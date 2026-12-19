import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bomb,
  Check,
  Clock,
  Coins,
  Crown,
  Flame,
  Palette,
  Phone,
  RotateCcw,
  Scissors,
  ShieldCheck,
  Sparkles,
  Tv,
  Vote,
} from 'lucide-react';
import {
  getTimeBombBlockedTargetId,
  TIME_BOMB_ROLES_META,
} from '../../shared/newPartyGames';
import type {
  BlooketPublicState,
  ClientMessage,
  FakeArtistPublicState,
  GarticPhonePublicState,
  JackboxPublicState,
  RoomPublicState,
  TimeBombPublicState,
} from '../../shared/types';
import { getGameTheme } from '../lib/gameThemes';
import { PlayerAvatar } from './PlayerAvatar';

interface NewPartyHostStageProps {
  roomState: RoomPublicState;
  serverOffsetMs?: number;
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
    const id = window.setInterval(() => setNowMs(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [endsAt]);

  if (!endsAt) return null;
  const effectiveNow = nowMs + serverOffsetMs;
  return Math.max(0, Math.ceil((endsAt - effectiveNow) / 1000));
}

// =========================================================================
// 1. TIME BOMB (Barak'Boom)
// =========================================================================

function TimeBombHostArena({
  tb,
  serverOffsetMs = 0,
  readOnlyTv = false,
  onSend,
}: {
  tb: TimeBombPublicState;
  serverOffsetMs?: number;
  readOnlyTv?: boolean;
  onSend: (msg: ClientMessage) => void;
}) {
  const theme = getGameTheme('time_bomb');
  const secLeft = useLiveCountdownSec(tb.stageEndsAt, serverOffsetMs);
  const moriartyLabel =
    tb.moriartyRangeMin === tb.moriartyRangeMax
      ? `${tb.moriartyRangeMin} Moriarty`
      : `${tb.moriartyRangeMin} ou ${tb.moriartyRangeMax} Moriarty`;
  const sherlockMin = Math.max(1, tb.players.length - tb.moriartyRangeMax);
  const sherlockMax = Math.max(1, tb.players.length - tb.moriartyRangeMin);
  const sherlockLabel =
    sherlockMin === sherlockMax
      ? `${sherlockMin} Sherlock`
      : `${sherlockMin} ou ${sherlockMax} Sherlock`;
  const activeCutter = tb.players.find((p) => p.id === tb.activeCutterId) ?? null;
  const blockedTargetId = getTimeBombBlockedTargetId(tb);
  const ackedRolesCount = tb.players.filter((p) => p.roleAcked).length;
  const ackedHandsCount = tb.players.filter((p) => p.handAcked).length;

  return (
    <div className="flex-1 flex flex-col gap-5">
      {/* Top Banner */}
      <div className={`rounded-2xl border px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 ${theme.surfaceClass}`}>
        <div className="flex flex-wrap items-center gap-3">
          <Bomb className="w-5 h-5 text-red-400 shrink-0" />
          <span className="font-display text-lg font-extrabold text-white">
            Barak’Boom (Time Bomb)
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-red-500/15 border border-red-400/40 font-mono text-xs font-extrabold text-red-200 tabular-nums">
            Manche {tb.roundNumber} / {tb.maxRounds}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono font-bold">
          <span className="px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 tabular-nums">
            🟩 Fils Verts : {tb.defuseFound} / {tb.defuseTotal}
          </span>
          <span className="px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-200 tabular-nums">
            ✂️ Coupes : {tb.cutsDoneThisRound} / {tb.cutsPerRound}
          </span>
          <span className="px-3 py-1 rounded-lg bg-red-500/15 border border-red-400/40 text-red-200 tabular-nums">
            💣 {tb.bombCount} Bombe{tb.bombCount > 1 ? 's' : ''}
          </span>
          {tb.stage === 'CUTTING' && secLeft !== null && (
            <span className="px-3 py-1 rounded-lg bg-red-500/20 border border-red-400/50 text-red-200 tabular-nums inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>{secLeft} s</span>
            </span>
          )}
          <span className="text-slate-300 hidden sm:inline">
            🕵️ {sherlockLabel} · 💣 {moriartyLabel}
          </span>
        </div>
      </div>

      {tb.lastCutEvent && (
        <div className={`rounded-2xl border px-5 py-3.5 text-center font-display text-base sm:text-lg font-extrabold text-white ${
          tb.bombExploded
            ? 'bg-red-950/80 border-red-400 text-red-100'
            : 'bg-slate-900/90 border-amber-400/40'
        }`}>
          {tb.lastCutEvent}
        </div>
      )}

      {/* ROLE_REVEAL */}
      {tb.stage === 'ROLE_REVEAL' && (
        <div className={`rounded-3xl border p-6 sm:p-10 text-center space-y-6 ${theme.surfaceClass}`}>
          <div>
            <p className="text-xs font-mono font-bold text-red-300">
              Rôles secrets distribués ({sherlockLabel} vs {moriartyLabel} · 💣 {tb.bombCount} Bombe{tb.bombCount > 1 ? 's' : ''})
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white mt-2">
              Regardez votre camp en cachette sur votre téléphone !
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-xl mx-auto">
              Maintenez le voile anti-curieux pour connaître votre camp, puis l’animateur distribue les {tb.cardsPerPlayer} cartes depuis l’écran central.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
            {tb.players.map((p) => (
              <div
                key={p.id}
                className={`px-3.5 py-3 rounded-2xl border flex items-center gap-2.5 ${
                  p.roleAcked
                    ? 'bg-emerald-950/50 border-emerald-500/60 text-white'
                    : 'bg-slate-950/70 border-slate-800 text-slate-400'
                }`}
              >
                <PlayerAvatar avatar={p.avatar} alt={p.name} size="sm" />
                <span className="text-xs font-bold truncate flex-1 text-left">{p.name}</span>
                {p.roleAcked && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
              </div>
            ))}
          </div>

          {!readOnlyTv && (
            <button
              type="button"
              onClick={() => onSend({ type: 'tb_deal_round' })}
              className="min-h-[52px] px-7 py-3 rounded-xl bg-red-500 hover:bg-red-400 text-white font-display text-base font-extrabold inline-flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-5 h-5" />
              <span>
                Distribuer les cartes — Manche {tb.roundNumber}/{tb.maxRounds} ({ackedRolesCount}/
                {tb.players.length} prêts)
              </span>
            </button>
          )}
        </div>
      )}

      {/* DEAL_PEEK */}
      {tb.stage === 'DEAL_PEEK' && (
        <div className={`rounded-3xl border p-6 sm:p-10 text-center space-y-6 ${theme.surfaceClass}`}>
          <div>
            <p className="text-xs font-mono font-bold text-amber-300">
              Manche {tb.roundNumber} / {tb.maxRounds} · {tb.cardsPerPlayer} cartes par joueur
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-2">
              Regardez vos cartes sur votre téléphone avant qu’elles se recachent !
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-xl mx-auto">
              Mode carte « juste à poser » : une fois regardées, vos cartes sont mélangées face cachée devant vous.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
            {tb.players.map((p) => (
              <div
                key={p.id}
                className={`px-3.5 py-3 rounded-2xl border flex items-center gap-2.5 ${
                  p.handAcked
                    ? 'bg-emerald-950/50 border-emerald-500/60 text-white'
                    : 'bg-slate-950/70 border-amber-500/30 text-slate-300'
                }`}
              >
                <PlayerAvatar avatar={p.avatar} alt={p.name} size="sm" />
                <span className="text-xs font-bold truncate flex-1 text-left">{p.name}</span>
                <span className="text-[11px] font-mono font-bold shrink-0">
                  {p.handAcked ? '✅ Posées' : '👀 Regarde'}
                </span>
              </div>
            ))}
          </div>

          {!readOnlyTv && (
            <button
              type="button"
              onClick={() => onSend({ type: 'tb_start_cuts' })}
              className="min-h-[52px] px-7 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-base font-extrabold inline-flex items-center gap-2 cursor-pointer"
            >
              <Scissors className="w-5 h-5" />
              <span>
                Lancer les coupes maintenant ({ackedHandsCount}/{tb.players.length})
              </span>
            </button>
          )}
        </div>
      )}

      {/* CUTTING & ROUND_END */}
      {(tb.stage === 'CUTTING' || tb.stage === 'ROUND_END') && (
        <div className="space-y-5">
          {tb.stage === 'CUTTING' && activeCutter && (
            <div className="rounded-2xl bg-amber-400/15 border border-amber-400/50 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <PlayerAvatar avatar={activeCutter.avatar} alt={activeCutter.name} size="sm" />
                <div>
                  <p className="text-xs font-mono font-bold text-amber-300">
                    Pince active ✂️ ({tb.cutsDoneThisRound}/{tb.cutsPerRound} coupes cette manche)
                  </p>
                  <p className="font-display text-xl font-extrabold text-white">
                    {activeCutter.name} choisit chez qui couper un fil sur son GSM…
                  </p>
                </div>
              </div>
            </div>
          )}

          {tb.stage === 'ROUND_END' && (
            <div className="rounded-2xl bg-slate-900 border border-amber-400/60 p-6 text-center space-y-4">
              {tb.lastCutResult && (() => {
                const res = tb.lastCutResult;
                const boxClass =
                  res.cardType === 'defuse'
                    ? 'bg-emerald-950/75 border-emerald-400 text-emerald-100'
                    : res.cardType === 'bomb'
                      ? 'bg-red-950/80 border-red-400 text-red-100'
                      : 'bg-slate-800/90 border-slate-500 text-slate-100';
                const badge =
                  res.cardType === 'defuse'
                    ? '🟩 FIL VERT (Désamorçage)'
                    : res.cardType === 'bomb'
                      ? '💣 BOMBE !'
                      : '⬜ FIL NEUTRE';
                return (
                  <div className={`max-w-lg mx-auto rounded-2xl border px-5 py-4 space-y-1 ${boxClass}`}>
                    <p className="text-xs font-mono font-bold opacity-85">
                      Résultat de la dernière coupe (fil #{res.cardIndex + 1})
                    </p>
                    <p className="font-display text-2xl font-extrabold">{badge}</p>
                    <p className="text-sm opacity-95">
                      <strong>{res.cutterName}</strong> a coupé chez <strong>{res.targetName}</strong> · Fils Verts : {tb.defuseFound}/{tb.defuseTotal}
                    </p>
                  </div>
                );
              })()}
              <h2 className="font-display text-2xl font-extrabold text-white">
                Fin de la manche {tb.roundNumber} / {tb.maxRounds} !
              </h2>
              <p className="text-sm text-slate-300">
                Les cartes restantes sont ramassées et redistribuées pour la manche suivante.
              </p>
              {!readOnlyTv && (
                <button
                  type="button"
                  onClick={() => onSend({ type: 'tb_deal_round' })}
                  className="min-h-[50px] px-6 py-3 rounded-xl bg-red-500 hover:bg-red-400 text-white font-display text-base font-extrabold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>Distribuer la manche {tb.roundNumber + 1} / {tb.maxRounds}</span>
                </button>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {tb.players.map((p) => {
              const isCutter = p.id === tb.activeCutterId && tb.stage === 'CUTTING';
              const isBlockedTarget = tb.stage === 'CUTTING' && blockedTargetId === p.id;
              return (
                <div
                  key={p.id}
                  className={`rounded-2xl border p-4 space-y-3 ${
                    isCutter
                      ? 'bg-amber-950/35 border-amber-400'
                      : isBlockedTarget
                        ? 'bg-slate-900/60 border-rose-500/40 opacity-80'
                        : 'bg-slate-900/90 border-red-500/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PlayerAvatar avatar={p.avatar} alt={p.name} size="sm" />
                      <span className="font-bold text-white truncate">{p.name}</span>
                    </div>
                    {isCutter && (
                      <span className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-xs font-extrabold whitespace-nowrap shrink-0">
                        ✂️ Pince
                      </span>
                    )}
                    {isBlockedTarget && (
                      <span className="px-2 py-0.5 rounded-lg bg-rose-500/20 border border-rose-400/50 text-rose-200 text-[10px] font-bold whitespace-nowrap shrink-0">
                        ⛔ Max 3 A/R
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-5 gap-2">
                    {p.slots.map((slot) => {
                      const canHostCut =
                        !readOnlyTv &&
                        tb.stage === 'CUTTING' &&
                        !slot.revealed &&
                        p.id !== tb.activeCutterId &&
                        !isBlockedTarget;
                      const cardVisual = !slot.revealed
                        ? 'bg-slate-950 border-slate-700 text-slate-400'
                        : slot.cardType === 'defuse'
                          ? 'bg-emerald-950/70 border-emerald-400 text-emerald-300'
                          : slot.cardType === 'bomb'
                            ? 'bg-red-950/80 border-red-500 text-red-200'
                            : 'bg-slate-800 border-slate-600 text-slate-300';
                      const icon = !slot.revealed
                        ? `#${slot.index + 1}`
                        : slot.cardType === 'defuse'
                          ? '🟩'
                          : slot.cardType === 'bomb'
                            ? '💣'
                            : '⬜';

                      return (
                        <button
                          key={slot.index}
                          type="button"
                          disabled={!canHostCut}
                          onClick={() =>
                            canHostCut &&
                            onSend({
                              type: 'tb_cut_card',
                              targetPlayerId: p.id,
                              cardIndex: slot.index,
                            })
                          }
                          className={`min-h-[54px] rounded-xl border font-mono text-sm font-extrabold flex flex-col items-center justify-center ${cardVisual} ${
                            canHostCut ? 'hover:border-amber-400 cursor-pointer' : 'cursor-default'
                          }`}
                        >
                          <span>{icon}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* PODIUM */}
      {tb.stage === 'PODIUM' && (
        <div className={`rounded-3xl border p-6 sm:p-10 text-center space-y-6 ${theme.surfaceClass}`}>
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-2xl bg-red-500/20 text-red-300 flex items-center justify-center">
              {tb.winnerSide === 'sherlock' ? (
                <ShieldCheck className="w-9 h-9 text-emerald-300" />
              ) : (
                <Bomb className="w-9 h-9 text-red-400" />
              )}
            </div>
          </div>

          {(() => {
            const actualMoriarty = tb.players.filter((p) => p.revealedRole === 'moriarty').length;
            const actualSherlock = tb.players.length - actualMoriarty;
            return (
              <div>
                <p className="text-xs font-mono font-bold text-red-300">
                  Fin de partie · Barak’Boom · {actualSherlock} Sherlock vs {actualMoriarty} Moriarty · {tb.bombCount} Bombe{tb.bombCount > 1 ? 's' : ''}
                </p>
                <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white mt-2">
                  {tb.winnerSide === 'sherlock'
                    ? '🕵️ Victoire de l’Équipe Sherlock !'
                    : '💣 Victoire de l’Équipe Moriarty !'}
                </h1>
                {tb.winReason && (
                  <p className="text-base text-slate-200 mt-2 max-w-2xl mx-auto">{tb.winReason}</p>
                )}
              </div>
            );
          })()}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-4xl mx-auto text-left">
            {tb.players.map((p) => {
              const meta = p.revealedRole ? TIME_BOMB_ROLES_META[p.revealedRole] : null;
              return (
                <div
                  key={p.id}
                  className="rounded-2xl p-4 border bg-slate-950/80 border-slate-800 flex items-center gap-3"
                >
                  <PlayerAvatar avatar={p.avatar} alt={p.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-white truncate">{p.name}</p>
                    <p className="text-xs font-semibold text-amber-300 truncate">
                      {meta ? `${meta.emoji} ${meta.name}` : '—'}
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
                className="min-h-[48px] px-5 py-3 rounded-xl bg-red-500 hover:bg-red-400 text-white font-display font-extrabold inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Rejouer Barak’Boom</span>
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

// =========================================================================
// 2. GARTIC PHONE (Gartic Barak)
// =========================================================================

function GarticPhoneHostArena({
  gp,
  serverOffsetMs = 0,
  readOnlyTv = false,
  onSend,
}: {
  gp: GarticPhonePublicState;
  serverOffsetMs?: number;
  readOnlyTv?: boolean;
  onSend: (msg: ClientMessage) => void;
}) {
  const theme = getGameTheme('gartic_phone');
  const secLeft = useLiveCountdownSec(gp.stageEndsAt, serverOffsetMs);
  const activeChain = gp.chains[gp.revealChainIdx] ?? gp.chains[0];

  return (
    <div className="flex-1 flex flex-col gap-5">
      <div className={`rounded-2xl border px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 ${theme.surfaceClass}`}>
        <div className="flex flex-wrap items-center gap-3">
          <Phone className="w-5 h-5 text-pink-400 shrink-0" />
          <span className="font-display text-lg font-extrabold text-white">
            Gartic Barak · Téléphone Arabe
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-pink-500/15 border border-pink-400/40 font-mono text-xs font-extrabold text-pink-200 tabular-nums">
            Étape {Math.min(gp.roundStep + 1, gp.totalSteps)} / {gp.totalSteps}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {secLeft !== null && (gp.stage === 'WRITING' || gp.stage === 'DRAWING' || gp.stage === 'GUESSING') && (
            <span className="px-3 py-1 rounded-lg bg-pink-500/20 border border-pink-400/50 font-mono text-sm font-black text-pink-200 tabular-nums inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              <span>{secLeft} s</span>
            </span>
          )}
          <span className="font-mono text-xs font-bold text-slate-300 tabular-nums">
            {gp.submittedPlayerIds.length} / {gp.players.length} envoyés
          </span>
        </div>
      </div>

      {(gp.stage === 'WRITING' || gp.stage === 'DRAWING' || gp.stage === 'GUESSING') && (
        <div className={`rounded-3xl border p-6 sm:p-10 text-center space-y-6 ${theme.surfaceClass}`}>
          <div>
            <p className="text-xs font-mono font-bold text-pink-300">
              {gp.stage === 'WRITING'
                ? 'Étape 1 · Phrase absurde de départ'
                : gp.stage === 'DRAWING'
                  ? 'Étape 2 · Dessine la phrase reçue'
                  : 'Étape 3 · Devine le dessin reçu'}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white mt-2">
              {gp.stage === 'WRITING'
                ? 'Écrivez une scène belge complètement barrée !'
                : gp.stage === 'DRAWING'
                  ? 'À vos stylets ! Dessinez la phrase sur votre GSM'
                  : 'Qu’est-ce que c’est que ce gribouillis ?'}
            </h1>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
            {gp.players.map((p) => {
              const done = gp.submittedPlayerIds.includes(p.id);
              return (
                <div
                  key={p.id}
                  className={`px-3.5 py-3 rounded-2xl border flex items-center gap-2.5 ${
                    done
                      ? 'bg-emerald-950/50 border-emerald-500/60 text-white'
                      : 'bg-slate-950/70 border-slate-800 text-slate-400'
                  }`}
                >
                  <PlayerAvatar avatar={p.avatar} alt={p.name} size="sm" />
                  <span className="text-xs font-bold truncate flex-1 text-left">{p.name}</span>
                  {done && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                </div>
              );
            })}
          </div>

          {!readOnlyTv && (
            <button
              type="button"
              onClick={() => onSend({ type: 'gp_advance_stage' })}
              className="min-h-[50px] px-6 py-3 rounded-xl bg-pink-500 hover:bg-pink-400 text-white font-display text-base font-extrabold inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Passer à l’étape suivante</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {gp.stage === 'REVEAL' && activeChain && (
        <div className={`rounded-3xl border p-6 sm:p-8 space-y-6 ${theme.surfaceClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-mono font-bold text-pink-300">
                Album de {activeChain.ownerName} ({gp.revealChainIdx + 1}/{gp.chains.length})
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                📞 Les carnets passés à la moulinette !
              </h2>
            </div>

            {!readOnlyTv && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (gp.revealStepIdx > 0) {
                      onSend({
                        type: 'gp_reveal_nav',
                        chainIdx: gp.revealChainIdx,
                        stepIdx: gp.revealStepIdx - 1,
                      });
                    } else if (gp.revealChainIdx > 0) {
                      const prevIdx = gp.revealChainIdx - 1;
                      const maxS = Math.max(0, (gp.chains[prevIdx]?.steps.length ?? 1) - 1);
                      onSend({ type: 'gp_reveal_nav', chainIdx: prevIdx, stepIdx: maxS });
                    }
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Précédent</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const maxStep = Math.max(0, activeChain.steps.length - 1);
                    if (gp.revealStepIdx < maxStep) {
                      onSend({
                        type: 'gp_reveal_nav',
                        chainIdx: gp.revealChainIdx,
                        stepIdx: gp.revealStepIdx + 1,
                      });
                    } else if (gp.revealChainIdx < gp.chains.length - 1) {
                      onSend({
                        type: 'gp_reveal_nav',
                        chainIdx: gp.revealChainIdx + 1,
                        stepIdx: 0,
                      });
                    }
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-pink-500 hover:bg-pink-400 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Suivant</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSend({ type: 'gp_advance_stage' })}
                  className="min-h-[44px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer"
                >
                  Terminer &amp; Podium
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {gp.chains.map((c, idx) => (
              <button
                key={c.ownerId}
                type="button"
                disabled={readOnlyTv}
                onClick={() =>
                  !readOnlyTv && onSend({ type: 'gp_reveal_nav', chainIdx: idx, stepIdx: 0 })
                }
                className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 whitespace-nowrap ${
                  idx === gp.revealChainIdx
                    ? 'bg-pink-500 text-white border-pink-400'
                    : 'bg-slate-950/70 border-slate-800 text-slate-300'
                } ${readOnlyTv ? 'cursor-default' : 'cursor-pointer'}`}
              >
                <PlayerAvatar avatar={c.ownerAvatar} alt={c.ownerName} size="xs" />
                <span>{c.ownerName}</span>
              </button>
            ))}
          </div>

          <div className="space-y-4 max-w-3xl mx-auto">
            {activeChain.steps.slice(0, gp.revealStepIdx + 1).map((st) => (
              <div
                key={st.stepIndex}
                className="rounded-2xl bg-slate-950/85 border border-pink-500/30 p-4 space-y-3"
              >
                <div className="flex items-center gap-2 text-xs text-pink-200 font-bold">
                  <PlayerAvatar avatar={st.authorAvatar} alt={st.authorName} size="xs" />
                  <span>
                    {st.authorName} ·{' '}
                    {st.type === 'text'
                      ? st.stepIndex === 0
                        ? 'Phrase de départ'
                        : 'A deviné :'
                      : 'A dessiné :'}
                  </span>
                </div>
                {st.type === 'text' ? (
                  <p className="font-display text-xl sm:text-2xl font-extrabold text-white">
                    « {st.content || '—'} »
                  </p>
                ) : st.content ? (
                  <img
                    src={st.content}
                    alt={`Dessin de ${st.authorName}`}
                    className="w-full max-w-md mx-auto rounded-xl border border-slate-700 bg-slate-900"
                  />
                ) : (
                  <p className="text-sm italic text-slate-400">(Pas de dessin envoyé)</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {gp.stage === 'PODIUM' && (
        <div className={`rounded-3xl border p-6 sm:p-10 text-center space-y-6 ${theme.surfaceClass}`}>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white">
            📞 Tous les albums Gartic Barak !
          </h1>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            {gp.chains.map((chain) => (
              <div
                key={chain.ownerId}
                className="rounded-2xl bg-slate-950/80 border border-pink-500/30 p-4 space-y-3"
              >
                <p className="text-xs font-mono font-bold text-pink-300">
                  Carnet de {chain.ownerName}
                </p>
                {chain.steps.map((st) => (
                  <div key={st.stepIndex} className="space-y-1">
                    <p className="text-[11px] font-bold text-slate-400">{st.authorName} :</p>
                    {st.type === 'text' ? (
                      <p className="text-sm font-bold text-white">« {st.content} »</p>
                    ) : st.content ? (
                      <img
                        src={st.content}
                        alt={st.authorName}
                        className="w-48 rounded-lg border border-slate-700"
                      />
                    ) : null}
                  </div>
                ))}
              </div>
            ))}
          </div>
          {!readOnlyTv && (
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => onSend({ type: 'start_game' })}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-pink-500 hover:bg-pink-400 text-white font-display font-extrabold inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Rejouer Gartic Barak</span>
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

// =========================================================================
// 3. FAKE ARTIST GOES TO NEW YORK
// =========================================================================

function FakeArtistHostArena({
  fa,
  serverOffsetMs = 0,
  readOnlyTv = false,
  onSend,
}: {
  fa: FakeArtistPublicState;
  serverOffsetMs?: number;
  readOnlyTv?: boolean;
  onSend: (msg: ClientMessage) => void;
}) {
  const theme = getGameTheme('fake_artist');
  const secLeft = useLiveCountdownSec(fa.stageEndsAt, serverOffsetMs);
  const activeDrawer = fa.players.find((p) => p.id === fa.activeDrawerId) ?? null;
  const pendingFake = fa.players.find((p) => p.id === fa.pendingFakeId) ?? null;

  return (
    <div className="flex-1 flex flex-col gap-5">
      <div className={`rounded-2xl border px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 ${theme.surfaceClass}`}>
        <div className="flex flex-wrap items-center gap-3">
          <Palette className="w-5 h-5 text-orange-400 shrink-0" />
          <span className="font-display text-lg font-extrabold text-white">
            Le Faux Artiste à Barakiville
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-orange-500/15 border border-orange-400/40 text-xs font-bold text-orange-200">
            Catégorie : {fa.category}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-bold text-orange-200 tabular-nums">
            Tour {fa.roundNumber} / {fa.maxRounds}
          </span>
          {secLeft !== null && fa.stage === 'DRAWING' && (
            <span className="px-3 py-1 rounded-lg bg-orange-500/20 border border-orange-400/50 font-mono text-xs font-black text-orange-200 tabular-nums">
              ⏱ {secLeft} s
            </span>
          )}
        </div>
      </div>

      {fa.stage === 'ROLE_REVEAL' && (
        <div className={`rounded-3xl border p-6 sm:p-10 text-center space-y-6 ${theme.surfaceClass}`}>
          <div>
            <p className="text-xs font-mono font-bold text-orange-300">
              Catégorie publique : {fa.category}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white mt-2">
              Tous les artistes ont le mot… sauf le Faux Artiste !
            </h1>
            <p className="text-sm text-slate-300 mt-2">
              Regardez votre écran en cachette puis préparez votre couleur attitrée.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
            {fa.players.map((p) => (
              <div
                key={p.id}
                className={`px-3.5 py-3 rounded-2xl border flex items-center gap-2.5 ${
                  p.roleAcked
                    ? 'bg-emerald-950/50 border-emerald-500/60 text-white'
                    : 'bg-slate-950/70 border-slate-800 text-slate-400'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full shrink-0"
                  style={{ backgroundColor: p.color }}
                />
                <span className="text-xs font-bold truncate flex-1 text-left">{p.name}</span>
                {p.roleAcked && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
              </div>
            ))}
          </div>

          {!readOnlyTv && (
            <button
              type="button"
              onClick={() => onSend({ type: 'fa_start_drawing' })}
              className="min-h-[52px] px-7 py-3 rounded-xl bg-orange-400 hover:bg-orange-300 text-slate-950 font-display text-base font-extrabold inline-flex items-center gap-2 cursor-pointer"
            >
              <Palette className="w-5 h-5" />
              <span>Démarrer le dessin commun</span>
            </button>
          )}
        </div>
      )}

      {(fa.stage === 'DRAWING' || fa.stage === 'VOTING' || fa.stage === 'LAST_CHANCE') && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5 items-start">
          {/* Shared Canvas */}
          <div className={`rounded-3xl border p-4 sm:p-6 space-y-4 ${theme.surfaceClass}`}>
            {fa.stage === 'DRAWING' && activeDrawer && (
              <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-slate-950/85 border border-orange-400/40">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-4 h-4 rounded-full shrink-0"
                    style={{ backgroundColor: activeDrawer.color }}
                  />
                  <span className="font-display font-extrabold text-white">
                    C’est au tour de {activeDrawer.name} de tracer 1 trait unique !
                  </span>
                </div>
                <span className="text-xs font-mono text-orange-300 shrink-0">
                  {fa.strokes.length} trait(s)
                </span>
              </div>
            )}

            {fa.stage === 'VOTING' && (
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-orange-500/15 border border-orange-400/50">
                <p className="font-display font-extrabold text-white">
                  🗳️ Qui est le Faux Artiste ? Votez sur vos téléphones !
                </p>
                {!readOnlyTv && (
                  <button
                    type="button"
                    onClick={() => onSend({ type: 'fa_resolve_vote' })}
                    className="min-h-[40px] px-4 rounded-xl bg-orange-400 hover:bg-orange-300 text-slate-950 text-xs font-extrabold cursor-pointer"
                  >
                    Dépouiller les votes
                  </button>
                )}
              </div>
            )}

            {fa.stage === 'LAST_CHANCE' && (
              <div className="px-4 py-3 rounded-xl bg-rose-950/70 border border-rose-400/60 text-center">
                <p className="font-display text-lg font-extrabold text-white">
                  🎭 {pendingFake?.name ?? 'Le Faux Artiste'} est démasqué ! Il tente de deviner le mot secret…
                </p>
              </div>
            )}

            <div className="w-full aspect-[10/7] rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden">
              <svg viewBox="0 0 1000 700" className="w-full h-full">
                {fa.strokes.map((st, idx) => (
                  <polyline
                    key={idx}
                    fill="none"
                    stroke={st.color}
                    strokeWidth={10}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={st.points.map((pt) => `${pt.x},${pt.y}`).join(' ')}
                  />
                ))}
              </svg>
            </div>
          </div>

          {/* Color Legend */}
          <div className={`rounded-2xl border p-4 space-y-3 ${theme.surfaceClass}`}>
            <p className="text-xs font-mono font-bold text-orange-300">
              Couleurs des artistes
            </p>
            <div className="space-y-2">
              {fa.players.map((p) => {
                const isDrawing = fa.stage === 'DRAWING' && p.id === fa.activeDrawerId;
                return (
                  <div
                    key={p.id}
                    className={`px-3 py-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                      isDrawing
                        ? 'bg-orange-500/20 border-orange-400 text-white'
                        : 'bg-slate-950/75 border-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0"
                        style={{ backgroundColor: p.color }}
                      />
                      <span className="text-xs font-bold truncate">{p.name}</span>
                    </div>
                    {fa.stage === 'DRAWING' && isDrawing && (
                      <span className="text-[11px] font-bold text-orange-300 shrink-0">✏️ En cours</span>
                    )}
                    {fa.stage === 'VOTING' && (
                      <span className="text-[11px] font-bold text-slate-400 shrink-0">
                        {p.hasVoted ? '✅ Voté' : '⏳'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {fa.stage === 'PODIUM' && (
        <div className={`rounded-3xl border p-6 sm:p-10 text-center space-y-6 ${theme.surfaceClass}`}>
          <div>
            <p className="text-xs font-mono font-bold text-orange-300">
              Mot secret : « {fa.secretWordOnPodium ?? '—'} » ({fa.category})
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white mt-2">
              {fa.winnerSide === 'artists'
                ? '🎨 Victoire des Artistes !'
                : '🕵️ Victoire du Faux Artiste !'}
            </h1>
            {fa.winReason && (
              <p className="text-base text-slate-200 mt-2 max-w-2xl mx-auto">{fa.winReason}</p>
            )}
          </div>

          <div className="w-full max-w-xl mx-auto aspect-[10/7] rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden">
            <svg viewBox="0 0 1000 700" className="w-full h-full">
              {fa.strokes.map((st, idx) => (
                <polyline
                  key={idx}
                  fill="none"
                  stroke={st.color}
                  strokeWidth={10}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={st.points.map((pt) => `${pt.x},${pt.y}`).join(' ')}
                />
              ))}
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-4xl mx-auto text-left">
            {fa.players.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl p-4 border bg-slate-950/80 border-slate-800 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0"
                    style={{ backgroundColor: p.color }}
                  />
                  <span className="font-bold text-white truncate">{p.name}</span>
                </div>
                <span
                  className={`text-xs font-bold shrink-0 ${
                    p.revealedFake ? 'text-rose-300' : 'text-emerald-300'
                  }`}
                >
                  {p.revealedFake ? '🎭 Faux Artiste' : '🎨 Artiste'}
                </span>
              </div>
            ))}
          </div>

          {!readOnlyTv && (
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => onSend({ type: 'start_game' })}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-orange-400 hover:bg-orange-300 text-slate-950 font-display font-extrabold inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Rejouer Faux Artiste</span>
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

// =========================================================================
// 4. JACKBOX (BarakBox · Quiplash Belge)
// =========================================================================

function JackboxHostArena({
  jb,
  serverOffsetMs = 0,
  readOnlyTv = false,
  onSend,
}: {
  jb: JackboxPublicState;
  serverOffsetMs?: number;
  readOnlyTv?: boolean;
  onSend: (msg: ClientMessage) => void;
}) {
  const theme = getGameTheme('jackbox');
  const secLeft = useLiveCountdownSec(jb.stageEndsAt, serverOffsetMs);
  const activeMatchup = jb.matchups[jb.activeMatchupIdx] ?? null;
  const sortedScores = [...jb.players].sort((a, b) => b.score - a.score);

  return (
    <div className="flex-1 flex flex-col gap-5">
      <div className={`rounded-2xl border px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 ${theme.surfaceClass}`}>
        <div className="flex flex-wrap items-center gap-3">
          <Tv className="w-5 h-5 text-indigo-300 shrink-0" />
          <span className="font-display text-lg font-extrabold text-white">
            BarakBox · Duels Quiplash
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-indigo-500/15 border border-indigo-400/40 font-mono text-xs font-extrabold text-indigo-200 tabular-nums">
            Manche {jb.roundNumber} / {jb.totalRounds}
            {jb.roundNumber >= jb.totalRounds && jb.totalRounds > 1 ? ' (×2 PTS)' : ''}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {secLeft !== null && (jb.stage === 'WRITING' || jb.stage === 'VOTING') && (
            <span className="px-3 py-1 rounded-lg bg-indigo-500/20 border border-indigo-400/50 font-mono text-sm font-black text-indigo-200 tabular-nums">
              ⏱ {secLeft} s
            </span>
          )}
        </div>
      </div>

      {jb.stage === 'WRITING' && (
        <div className={`rounded-3xl border p-6 sm:p-10 text-center space-y-6 ${theme.surfaceClass}`}>
          <div>
            <p className="text-xs font-mono font-bold text-indigo-300">
              Phase d’écriture ({jb.submittedPlayerIds.length} / {jb.players.length} prêts)
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white mt-2">
              Répondez le plus drôle possible sur votre téléphone !
            </h1>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
            {jb.players.map((p) => {
              const done = jb.submittedPlayerIds.includes(p.id);
              return (
                <div
                  key={p.id}
                  className={`px-3.5 py-3 rounded-2xl border flex items-center gap-2.5 ${
                    done
                      ? 'bg-emerald-950/50 border-emerald-500/60 text-white'
                      : 'bg-slate-950/70 border-slate-800 text-slate-400'
                  }`}
                >
                  <PlayerAvatar avatar={p.avatar} alt={p.name} size="sm" />
                  <span className="text-xs font-bold truncate flex-1 text-left">{p.name}</span>
                  {done && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                </div>
              );
            })}
          </div>

          {!readOnlyTv && (
            <button
              type="button"
              onClick={() => onSend({ type: 'jb_start_voting' })}
              className="min-h-[52px] px-7 py-3 rounded-xl bg-indigo-400 hover:bg-indigo-300 text-slate-950 font-display text-base font-extrabold inline-flex items-center gap-2 cursor-pointer"
            >
              <Vote className="w-5 h-5" />
              <span>Ouvrir les duels &amp; votes</span>
            </button>
          )}
        </div>
      )}

      {(jb.stage === 'VOTING' || jb.stage === 'MATCHUP_REVEAL') && activeMatchup && (
        <div className={`rounded-3xl border p-6 sm:p-10 space-y-6 ${theme.surfaceClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-mono font-bold text-indigo-300">
              Duel {jb.activeMatchupIdx + 1} / {jb.matchups.length}
            </span>
            {jb.stage === 'VOTING' && (
              <span className="text-xs font-mono font-bold text-slate-300">
                {jb.votedPlayerIds.length} vote(s) enregistré(s)
              </span>
            )}
          </div>

          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white text-center">
            {activeMatchup.prompt}
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
            {activeMatchup.answers.map((ans, idx) => {
              const totalVotes = activeMatchup.answers.reduce((s, a) => s + a.voterIds.length, 0);
              const isQuiplash =
                jb.stage === 'MATCHUP_REVEAL' &&
                totalVotes >= 2 &&
                ans.voterIds.length === totalVotes;

              return (
                <div
                  key={ans.playerId}
                  className={`rounded-2xl border p-6 space-y-3 ${
                    isQuiplash
                      ? 'bg-amber-950/40 border-amber-400'
                      : 'bg-slate-950/80 border-indigo-400/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-bold text-indigo-300">
                      Réponse {idx === 0 ? 'A' : 'B'}
                    </span>
                    {jb.stage === 'MATCHUP_REVEAL' && (
                      <span className="text-xs font-extrabold text-amber-300">
                        +{ans.pointsAwarded} pts ({ans.voterIds.length} voix)
                      </span>
                    )}
                  </div>
                  <p className="font-display text-xl sm:text-2xl font-extrabold text-white">
                    « {ans.text} »
                  </p>
                  {jb.stage === 'MATCHUP_REVEAL' && (
                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                      <span className="font-bold text-indigo-200">
                        Par {ans.playerName ?? 'Joueur'}
                      </span>
                      {isQuiplash && (
                        <span className="font-extrabold text-amber-300">
                          ⚡ BARAK-LASH UNANIME !
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!readOnlyTv && (
            <div className="text-center">
              <button
                type="button"
                onClick={() => onSend({ type: 'jb_next_step' })}
                className="min-h-[50px] px-6 py-3 rounded-xl bg-indigo-400 hover:bg-indigo-300 text-slate-950 font-display text-base font-extrabold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {jb.stage === 'VOTING'
                    ? 'Révéler les résultats du duel'
                    : jb.activeMatchupIdx + 1 < jb.matchups.length
                      ? 'Duel suivant'
                      : jb.roundNumber < jb.totalRounds
                        ? 'Passer à la manche suivante'
                        : 'Voir le podium final'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {jb.stage === 'PODIUM' && (
        <div className={`rounded-3xl border p-6 sm:p-10 text-center space-y-6 ${theme.surfaceClass}`}>
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center">
              <Crown className="w-9 h-9" />
            </div>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white">
            📺 Podium BarakBox !
          </h1>
          <div className="max-w-2xl mx-auto space-y-2.5 text-left">
            {sortedScores.map((p, idx) => (
              <div
                key={p.id}
                className="px-4 py-3 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-sm font-black text-indigo-300 w-6">
                    #{idx + 1}
                  </span>
                  <PlayerAvatar avatar={p.avatar} alt={p.name} size="sm" />
                  <span className="font-bold text-white truncate">{p.name}</span>
                </div>
                <span className="font-mono text-base font-extrabold text-amber-300 tabular-nums shrink-0">
                  {p.score} pts
                </span>
              </div>
            ))}
          </div>
          {!readOnlyTv && (
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => onSend({ type: 'start_game' })}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-indigo-400 hover:bg-indigo-300 text-slate-950 font-display font-extrabold inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Rejouer BarakBox</span>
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

// =========================================================================
// 5. BLOOKET (Barak'Quest · Course aux Coffres)
// =========================================================================

function BlooketHostArena({
  bk,
  serverOffsetMs = 0,
  readOnlyTv = false,
  onSend,
}: {
  bk: BlooketPublicState;
  serverOffsetMs?: number;
  readOnlyTv?: boolean;
  onSend: (msg: ClientMessage) => void;
}) {
  const theme = getGameTheme('blooket');
  const secLeft = useLiveCountdownSec(bk.endsAt, serverOffsetMs);
  const sorted = [...bk.players].sort((a, b) => b.score - a.score);
  const maxGold = Math.max(100, ...sorted.map((p) => p.score));

  return (
    <div className="flex-1 flex flex-col gap-5">
      <div className={`rounded-2xl border px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 ${theme.surfaceClass}`}>
        <div className="flex flex-wrap items-center gap-3">
          <Coins className="w-5 h-5 text-yellow-300 shrink-0" />
          <span className="font-display text-lg font-extrabold text-white">
            Barak’Quest · Course aux Coffres
          </span>
          <span className="font-mono text-xs font-bold text-yellow-200 tabular-nums">
            {bk.totalQuestionsAnswered} réponses jouées
          </span>
        </div>

        <div className="flex items-center gap-3">
          {bk.stage === 'PLAYING' && secLeft !== null && (
            <span className="px-3 py-1 rounded-lg bg-yellow-400/20 border border-yellow-400/50 font-mono text-base font-black text-yellow-200 tabular-nums">
              ⏱ {secLeft} s
            </span>
          )}
          {bk.stage === 'PLAYING' && secLeft === null && (
            <span className="px-3 py-1 rounded-lg bg-yellow-400/15 border border-yellow-400/40 font-mono text-xs font-bold text-yellow-200">
              ∞ Sans timer
            </span>
          )}
          {!readOnlyTv && bk.stage === 'PLAYING' && (
            <button
              type="button"
              onClick={() => onSend({ type: 'bk_finish_game' })}
              className="min-h-[40px] px-4 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-xs font-extrabold cursor-pointer"
            >
              Terminer la course
            </button>
          )}
        </div>
      </div>

      {bk.stage === 'PLAYING' && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-5 items-start">
          {/* Gold Race Bars */}
          <div className={`rounded-3xl border p-5 sm:p-7 space-y-3.5 ${theme.surfaceClass}`}>
            <h2 className="font-display text-xl font-extrabold text-white">
              🏴‍☠️ Classement Or en temps réel
            </h2>
            <div className="space-y-3">
              {sorted.map((p, idx) => {
                const pct = Math.max(8, Math.round((p.score / maxGold) * 100));
                return (
                  <div
                    key={p.id}
                    className="rounded-2xl bg-slate-950/85 border border-yellow-500/25 p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono text-sm font-black text-yellow-300 w-6">
                          #{idx + 1}
                        </span>
                        <PlayerAvatar avatar={p.avatar} alt={p.name} size="sm" />
                        <span className="font-bold text-white truncate">{p.name}</span>
                        {p.streak >= 2 && (
                          <span className="text-xs font-bold text-orange-300 inline-flex items-center gap-0.5 shrink-0">
                            <Flame className="w-3.5 h-3.5" /> {p.streak}
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-lg font-black text-yellow-300 tabular-nums shrink-0">
                        🪙 {p.score.toLocaleString('fr-FR')}
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-900 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-yellow-400 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Steal Feed */}
          <div className={`rounded-2xl border p-4 space-y-3 ${theme.surfaceClass}`}>
            <p className="text-xs font-mono font-bold text-yellow-300">
              Journal des coffres &amp; pillages
            </p>
            <div className="space-y-2">
              {bk.feedEvents.map((ev, idx) => (
                <div
                  key={idx}
                  className="px-3 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-semibold text-slate-200"
                >
                  {ev}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {bk.stage === 'PODIUM' && (
        <div className={`rounded-3xl border p-6 sm:p-10 text-center space-y-6 ${theme.surfaceClass}`}>
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-2xl bg-yellow-400/20 text-yellow-300 flex items-center justify-center">
              <Crown className="w-9 h-9" />
            </div>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white">
            🏴‍☠️ Podium Barak’Quest !
          </h1>
          <div className="max-w-2xl mx-auto space-y-2.5 text-left">
            {sorted.map((p, idx) => (
              <div
                key={p.id}
                className="px-4 py-3 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-sm font-black text-yellow-300 w-6">
                    #{idx + 1}
                  </span>
                  <PlayerAvatar avatar={p.avatar} alt={p.name} size="sm" />
                  <span className="font-bold text-white truncate">{p.name}</span>
                </div>
                <span className="font-mono text-base font-extrabold text-yellow-300 tabular-nums shrink-0">
                  🪙 {p.score.toLocaleString('fr-FR')}
                </span>
              </div>
            ))}
          </div>
          {!readOnlyTv && (
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => onSend({ type: 'start_game' })}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-display font-extrabold inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Rejouer Barak’Quest</span>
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

// =========================================================================
// EXPORT ROUTER
// =========================================================================

export function NewPartyHostStage({
  roomState,
  serverOffsetMs = 0,
  readOnlyTv = false,
  onSend,
}: NewPartyHostStageProps) {
  const party = roomState.partyState;
  if (!party) return null;

  if (party.game === 'time_bomb') {
    return (
      <TimeBombHostArena
        tb={party.timeBomb}
        serverOffsetMs={serverOffsetMs}
        readOnlyTv={readOnlyTv}
        onSend={onSend}
      />
    );
  }
  if (party.game === 'gartic_phone') {
    return (
      <GarticPhoneHostArena
        gp={party.garticPhone}
        serverOffsetMs={serverOffsetMs}
        readOnlyTv={readOnlyTv}
        onSend={onSend}
      />
    );
  }
  if (party.game === 'fake_artist') {
    return (
      <FakeArtistHostArena
        fa={party.fakeArtist}
        serverOffsetMs={serverOffsetMs}
        readOnlyTv={readOnlyTv}
        onSend={onSend}
      />
    );
  }
  if (party.game === 'jackbox') {
    return (
      <JackboxHostArena
        jb={party.jackbox}
        serverOffsetMs={serverOffsetMs}
        readOnlyTv={readOnlyTv}
        onSend={onSend}
      />
    );
  }
  if (party.game === 'blooket') {
    return (
      <BlooketHostArena
        bk={party.blooket}
        serverOffsetMs={serverOffsetMs}
        readOnlyTv={readOnlyTv}
        onSend={onSend}
      />
    );
  }
  return null;
}
