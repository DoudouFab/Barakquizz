import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import {
  Bomb,
  Check,
  Coins,
  Eraser,
  Eye,
  EyeOff,
  Flame,
  Lock,
  Palette,
  RotateCcw,
  Scissors,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  GARTIC_IDEA_STARTERS,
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

interface NewPartyPlayerStageProps {
  roomState: RoomPublicState;
  playerId: string;
  onSend: (msg: ClientMessage) => void;
}

function useLiveCountdownSec(endsAt: number | null | undefined): number | null {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!endsAt) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [endsAt]);

  if (!endsAt) return null;
  return Math.max(0, Math.ceil((endsAt - nowMs) / 1000));
}

// =========================================================================
// 1. TIME BOMB (Barak'Boom)
// =========================================================================

function TimeBombPlayerStage({
  roomState,
  playerId,
  tb,
  onSend,
}: {
  roomState: RoomPublicState;
  playerId: string;
  tb: TimeBombPublicState;
  onSend: (msg: ClientMessage) => void;
}) {
  const theme = getGameTheme('time_bomb');
  const priv = roomState.partyPrivate;
  const myRole = priv?.tbMyRole ?? 'sherlock';
  const roleMeta = TIME_BOMB_ROLES_META[myRole];
  const myPlayer = tb.players.find((p) => p.id === playerId);

  const [revealRole, setRevealRole] = useState(false);
  const [peekHand, setPeekHand] = useState(false);
  const [peekSecLeft, setPeekSecLeft] = useState(6);
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);

  useEffect(() => {
    setPeekHand(false);
    setSelectedTargetId(null);
  }, [tb.stage, tb.roundNumber, tb.activeCutterId]);

  const onSendRef = useRef(onSend);
  onSendRef.current = onSend;

  // Auto-hide hand cards after 6 seconds ("mode carte juste à poser puis elle se recache")
  useEffect(() => {
    if (!peekHand || tb.stage !== 'DEAL_PEEK') return;
    setPeekSecLeft(6);
    const tickId = window.setInterval(() => {
      setPeekSecLeft((s) => Math.max(0, s - 1));
    }, 1000);
    const hideId = window.setTimeout(() => {
      setPeekHand(false);
      if (!myPlayer?.handAcked) {
        onSendRef.current({ type: 'tb_ack_hand' });
      }
    }, 6000);
    return () => {
      window.clearInterval(tickId);
      window.clearTimeout(hideId);
    };
  }, [peekHand, tb.stage, myPlayer?.handAcked]);

  const activeCutter = tb.players.find((p) => p.id === tb.activeCutterId) ?? null;
  const isMyTurnToCut = tb.stage === 'CUTTING' && tb.activeCutterId === playerId;
  const secLeft = useLiveCountdownSec(tb.stageEndsAt);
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
  const blockedTargetId = getTimeBombBlockedTargetId(tb);
  const selectedTarget =
    selectedTargetId && selectedTargetId !== playerId && selectedTargetId !== blockedTargetId
      ? tb.players.find((p) => p.id === selectedTargetId) ?? null
      : null;

  return (
    <div className="flex-1 flex flex-col gap-4">
      {/* Permanent Press-to-peek Privacy Veil */}
      <div className={`rounded-2xl border p-4 space-y-3 ${theme.surfaceClass}`}>
        <button
          type="button"
          onClick={() => setRevealRole((v) => !v)}
          className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-slate-950 border border-red-500/35 hover:border-red-400 flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-red-400 shrink-0" />
            <div>
              <p className="text-xs font-bold text-white">
                {revealRole
                  ? `${roleMeta.emoji} ${roleMeta.name}`
                  : 'Mon camp secret (toucher pour afficher)'}
              </p>
              <p className="text-[11px] text-slate-400">
                {revealRole ? 'Touche pour masquer' : 'Voile anti-curieux toujours accessible'}
              </p>
            </div>
          </div>
          {revealRole ? (
            <EyeOff className="w-4 h-4 text-slate-400 shrink-0" />
          ) : (
            <Eye className="w-4 h-4 text-red-400 shrink-0" />
          )}
        </button>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono font-bold text-slate-300 px-1">
          <span>
            💣 {tb.bombCount} Bombe{tb.bombCount > 1 ? 's' : ''} · 🕵️ {sherlockLabel} / 💣 {moriartyLabel}
          </span>
          {tb.stage === 'CUTTING' && secLeft !== null && (
            <span className="text-red-300 font-black tabular-nums">⏱ {secLeft} s</span>
          )}
        </div>

        {revealRole && (
          <div className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${roleMeta.badgeClass}`}>
            <p className="font-bold text-sm text-white">
              {roleMeta.emoji} {roleMeta.name}
            </p>
            <p className="text-slate-100 leading-relaxed">{roleMeta.description}</p>
          </div>
        )}
      </div>

      {/* ROLE_REVEAL */}
      {tb.stage === 'ROLE_REVEAL' && (
        <div className={`rounded-2xl border p-5 text-center space-y-4 ${theme.surfaceClass}`}>
          <h2 className="font-display text-xl font-extrabold text-white">
            Regarde ton camp secret en haut
          </h2>
          <p className="text-xs text-slate-300">
            Puis l’écran central distribuera les {tb.cardsPerPlayer} cartes de la manche{' '}
            {tb.roundNumber}.
          </p>
          <button
            type="button"
            disabled={myPlayer?.roleAcked}
            onClick={() => onSend({ type: 'tb_ack_role' })}
            className={`w-full min-h-[48px] px-5 py-3 rounded-xl font-display font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer ${
              myPlayer?.roleAcked
                ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300'
                : 'bg-red-500 hover:bg-red-400 text-white'
            }`}
          >
            <Check className="w-4 h-4" />
            <span>
              {myPlayer?.roleAcked
                ? 'Prêt ! En attente de la distribution centrale…'
                : 'J’ai vu mon rôle'}
            </span>
          </button>
        </div>
      )}

      {/* DEAL_PEEK: Carte juste à poser puis elle se recache */}
      {tb.stage === 'DEAL_PEEK' && (
        <div className={`rounded-2xl border p-5 space-y-4 ${theme.surfaceClass}`}>
          <div className="space-y-1 text-center">
            <p className="text-xs font-mono font-bold text-amber-300">
              Manche {tb.roundNumber} / {tb.maxRounds} · {tb.cardsPerPlayer} cartes reçues
            </p>
            <h2 className="font-display text-xl font-extrabold text-white">
              Tes cartes secrètes (mode « juste à poser »)
            </h2>
            <p className="text-xs text-slate-300">
              Regarde vite ce que tu as reçu : tes cartes se recachent automatiquement après 6 secondes et sont mélangées devant toi.
            </p>
          </div>

          {!peekHand ? (
            <div className="space-y-3">
              <button
                type="button"
                disabled={myPlayer?.handAcked}
                onClick={() => setPeekHand(true)}
                className={`w-full min-h-[54px] rounded-xl font-display font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer ${
                  myPlayer?.handAcked
                    ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300'
                    : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                }`}
              >
                <Eye className="w-4 h-4" />
                <span>
                  {myPlayer?.handAcked
                    ? 'Cartes mémorisées et posées face cachée ✅'
                    : 'Voir mes cartes reçues (6 s)'}
                </span>
              </button>

              {!myPlayer?.handAcked && (
                <button
                  type="button"
                  onClick={() => onSend({ type: 'tb_ack_hand' })}
                  className="w-full min-h-[42px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
                >
                  Je suis prêt sans regarder / Poser mes cartes
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-amber-300">
                <span>👀 Mémorise tes cartes…</span>
                <span>Recache dans {peekSecLeft} s</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(priv?.tbMyHandCards ?? []).map((card, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border text-center font-bold text-xs ${
                      card === 'defuse'
                        ? 'bg-emerald-950/70 border-emerald-400 text-emerald-200'
                        : card === 'bomb'
                          ? 'bg-red-950/80 border-red-400 text-red-200'
                          : 'bg-slate-900 border-slate-700 text-slate-200'
                    }`}
                  >
                    {card === 'defuse'
                      ? '🟩 Fil Vert'
                      : card === 'bomb'
                        ? '💣 BOMBE'
                        : '⬜ Fil Neutre'}
                  </div>
                ))}
              </div>

              {priv?.tbMyHandCounts && (
                <p className="text-xs text-center text-slate-200 font-semibold">
                  Résumé : 🟩 {priv.tbMyHandCounts.defuse} Fil(s) Vert(s) · 💣{' '}
                  {priv.tbMyHandCounts.bomb} Bombe · ⬜ {priv.tbMyHandCounts.neutral} Neutre(s)
                </p>
              )}

              <button
                type="button"
                onClick={() => {
                  setPeekHand(false);
                  onSend({ type: 'tb_ack_hand' });
                }}
                className="w-full min-h-[48px] rounded-xl bg-red-500 hover:bg-red-400 text-white font-display font-extrabold text-sm cursor-pointer"
              >
                Recacher mes cartes (prêt !)
              </button>
            </div>
          )}
        </div>
      )}

      {/* CUTTING */}
      {tb.stage === 'CUTTING' && (
        <div className={`rounded-2xl border p-5 space-y-4 ${theme.surfaceClass}`}>
          {tb.lastCutEvent && (
            <p className="px-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-semibold text-amber-200 text-center">
              {tb.lastCutEvent}
            </p>
          )}

          {isMyTurnToCut ? (
            <>
              <div className="space-y-1">
                <p className="text-xs font-mono font-bold text-amber-300 flex items-center gap-1.5">
                  <Scissors className="w-3.5 h-3.5" />
                  <span>C’est TOI qui tiens la Pince !</span>
                </p>
                <h2 className="font-display text-lg font-extrabold text-white">
                  {selectedTarget
                    ? `Choisis quel fil couper chez ${selectedTarget.name}`
                    : '1. Clique chez le joueur où tu veux aller couper'}
                </h2>
              </div>

              {!selectedTarget ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {tb.players
                    .filter((p) => p.id !== playerId)
                    .map((p) => {
                      const remainingCount = p.slots.filter((s) => !s.revealed).length;
                      const isBlocked = blockedTargetId === p.id;
                      const isDisabled = remainingCount === 0 || isBlocked;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          disabled={isDisabled}
                          onClick={() => !isDisabled && setSelectedTargetId(p.id)}
                          className={`min-h-[54px] px-4 py-3 rounded-xl border flex items-center justify-between gap-2 text-left ${
                            isBlocked
                              ? 'bg-slate-950/60 border-rose-500/40 opacity-60 cursor-not-allowed'
                              : remainingCount === 0
                                ? 'bg-slate-950 border-red-500/20 opacity-45 cursor-not-allowed'
                                : 'bg-slate-950 hover:border-amber-400 border-red-500/35 cursor-pointer'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <PlayerAvatar avatar={p.avatar} alt={p.name} size="sm" />
                            <div className="min-w-0">
                              <span className="font-bold text-white truncate block">{p.name}</span>
                              {isBlocked && (
                                <span className="text-[10px] font-bold text-rose-300 block">
                                  ⛔ Max 3 aller-retours atteint
                                </span>
                              )}
                            </div>
                          </div>
                          <span className="text-xs font-mono font-bold text-amber-300 shrink-0">
                            {remainingCount} carte(s)
                          </span>
                        </button>
                      );
                    })}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <PlayerAvatar
                        avatar={selectedTarget.avatar}
                        alt={selectedTarget.name}
                        size="sm"
                      />
                      <span className="font-bold text-white">{selectedTarget.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedTargetId(null)}
                      className="text-xs font-bold text-slate-300 underline cursor-pointer"
                    >
                      Changer de joueur
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {selectedTarget.slots.map((slot) => (
                      <button
                        key={slot.index}
                        type="button"
                        disabled={slot.revealed}
                        onClick={() =>
                          onSend({
                            type: 'tb_cut_card',
                            targetPlayerId: selectedTarget.id,
                            cardIndex: slot.index,
                          })
                        }
                        className={`min-h-[64px] rounded-xl border font-display font-extrabold text-sm flex flex-col items-center justify-center gap-1 ${
                          slot.revealed
                            ? 'bg-slate-950/50 border-slate-800 text-slate-500 cursor-not-allowed'
                            : 'bg-red-500/20 hover:bg-amber-400/25 border-amber-400/60 text-white cursor-pointer'
                        }`}
                      >
                        {slot.revealed ? (
                          <span>
                            {slot.cardType === 'defuse'
                              ? '🟩 Fil Vert'
                              : slot.cardType === 'bomb'
                                ? '💣 BOMBE'
                                : '⬜ Neutre'}
                          </span>
                        ) : (
                          <>
                            <Scissors className="w-4 h-4 text-amber-300" />
                            <span>Couper #{slot.index + 1}</span>
                          </>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-4 space-y-2">
              <Scissors className="w-8 h-8 text-amber-300 mx-auto" />
              <h2 className="font-display text-lg font-extrabold text-white">
                {activeCutter?.name ?? 'Un joueur'} tient la Pince…
              </h2>
              <p className="text-xs text-slate-300">
                Discutez autour de la table pour influencer son choix (ou bluffer) !
              </p>
              <p className="text-xs font-mono font-bold text-emerald-300 pt-1">
                🟩 Fils Verts coupés : {tb.defuseFound} / {tb.defuseTotal}
              </p>
            </div>
          )}
        </div>
      )}

      {/* ROUND_END */}
      {tb.stage === 'ROUND_END' && (
        <div className={`rounded-2xl border p-5 text-center space-y-3.5 ${theme.surfaceClass}`}>
          {tb.lastCutResult ? (() => {
            const res = tb.lastCutResult;
            const isMine = res.cutterId === playerId;
            const boxClass =
              res.cardType === 'defuse'
                ? 'bg-emerald-950/80 border-emerald-400 text-emerald-100'
                : res.cardType === 'bomb'
                  ? 'bg-red-950/85 border-red-400 text-red-100'
                  : 'bg-slate-800/90 border-slate-500 text-slate-100';
            const badge =
              res.cardType === 'defuse'
                ? '🟩 FIL VERT (Désamorçage !)'
                : res.cardType === 'bomb'
                  ? '💣 BOMBE !'
                  : '⬜ FIL NEUTRE';
            return (
              <div className={`rounded-2xl border px-4 py-4 space-y-1.5 ${boxClass}`}>
                <p className="text-[11px] font-mono font-bold opacity-85">
                  {isMine
                    ? `Résultat de ta coupe (fil #${res.cardIndex + 1} chez ${res.targetName})`
                    : `Dernière coupe de la manche (fil #${res.cardIndex + 1})`}
                </p>
                <p className="font-display text-xl font-extrabold">{badge}</p>
                {!isMine && (
                  <p className="text-xs opacity-90">
                    <strong>{res.cutterName}</strong> a coupé chez <strong>{res.targetName}</strong>
                  </p>
                )}
                <p className="text-xs font-mono font-bold pt-0.5">
                  🟩 Fils Verts : {tb.defuseFound} / {tb.defuseTotal}
                </p>
              </div>
            );
          })() : tb.lastCutEvent ? (
            <p className="px-3 py-2.5 rounded-xl bg-slate-950/80 border border-amber-400/40 text-xs font-bold text-amber-200">
              {tb.lastCutEvent}
            </p>
          ) : (
            <Bomb className="w-8 h-8 text-amber-300 mx-auto" />
          )}
          <h2 className="font-display text-lg font-extrabold text-white">
            Fin de la manche {tb.roundNumber} / {tb.maxRounds}
          </h2>
          <p className="text-xs text-slate-300">
            L’animateur va redistribuer les nouvelles cartes depuis l’écran central.
          </p>
        </div>
      )}

      {/* PODIUM */}
      {tb.stage === 'PODIUM' && (
        <div className={`rounded-2xl border p-5 space-y-3 ${theme.surfaceClass}`}>
          <h2 className="font-display text-xl font-extrabold text-white text-center">
            {tb.winnerSide === 'sherlock'
              ? '🕵️ Victoire Sherlock !'
              : '💣 Victoire Moriarty !'}
          </h2>
          {tb.winReason && (
            <p className="text-xs text-slate-300 text-center">{tb.winReason}</p>
          )}
          <div className="space-y-1.5">
            {tb.players.map((p) => {
              const meta = p.revealedRole ? TIME_BOMB_ROLES_META[p.revealedRole] : null;
              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950/70 border border-slate-800 text-xs"
                >
                  <span className="font-bold text-white">{p.name}</span>
                  <span className="text-amber-300 font-semibold">
                    {meta ? `${meta.emoji} ${meta.name}` : '—'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 2. GARTIC PHONE (Gartic Barak)
// =========================================================================

const GARTIC_COLORS = ['#F8FAFC', '#EC4899', '#FBBF24', '#38BDF8', '#10B981', '#EF4444'];

function GarticPhonePlayerStage({
  roomState,
  gp,
  onSend,
}: {
  roomState: RoomPublicState;
  gp: GarticPhonePublicState;
  onSend: (msg: ClientMessage) => void;
}) {
  const theme = getGameTheme('gartic_phone');
  const priv = roomState.partyPrivate;
  const secLeft = useLiveCountdownSec(gp.stageEndsAt);

  const [textDraft, setTextDraft] = useState('');
  const [inkColor, setInkColor] = useState(GARTIC_COLORS[0]);
  const [brushSize, setBrushSize] = useState(5);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const snapshotsRef = useRef<ImageData[]>([]);

  useEffect(() => {
    setTextDraft('');
    snapshotsRef.current = [];
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
  }, [gp.stage, gp.roundStep]);

  const initCanvasBg = (canvas: HTMLCanvasElement | null) => {
    if (!canvas) return;
    canvasRef.current = canvas;
    if (snapshotsRef.current.length === 0) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
  };

  const getCanvasCoords = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    snapshotsRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (snapshotsRef.current.length > 20) snapshotsRef.current.shift();
    drawingRef.current = true;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getCanvasCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = brushSize;
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCanvasCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const snap = snapshotsRef.current.pop();
    if (ctx && snap) {
      ctx.putImageData(snap, 0, 0);
    }
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    snapshotsRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const submitted = Boolean(priv?.gpMySubmitted);

  if (submitted && (gp.stage === 'WRITING' || gp.stage === 'DRAWING' || gp.stage === 'GUESSING')) {
    return (
      <div className={`rounded-2xl border p-6 text-center space-y-3 ${theme.surfaceClass}`}>
        <Check className="w-10 h-10 text-emerald-400 mx-auto" />
        <h2 className="font-display text-xl font-extrabold text-white">
          Envoyé ! 📩
        </h2>
        <p className="text-xs text-slate-300">
          En attente des autres joueurs ({gp.submittedPlayerIds.length}/{gp.players.length})…
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col gap-4">
      {(gp.stage === 'WRITING' || gp.stage === 'GUESSING') && (
        <div className={`rounded-2xl border p-5 space-y-4 ${theme.surfaceClass}`}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold text-pink-300">
              {gp.stage === 'WRITING' ? '📞 Phrase de départ' : '📞 Devine ce dessin'}
            </span>
            {secLeft !== null && (
              <span className="font-mono text-xs font-black text-pink-200">⏱ {secLeft} s</span>
            )}
          </div>

          {gp.stage === 'GUESSING' && priv?.gpMyDrawingToGuess && (
            <img
              src={priv.gpMyDrawingToGuess}
              alt="Dessin à deviner"
              className="w-full rounded-xl border border-slate-700 bg-slate-900"
            />
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const clean = textDraft.trim();
              if (!clean) return;
              onSend({
                type: gp.stage === 'WRITING' ? 'gp_submit_write' : 'gp_submit_guess',
                text: clean,
              });
            }}
            className="space-y-3"
          >
            <input
              type="text"
              maxLength={120}
              value={textDraft}
              onChange={(e) => setTextDraft(e.target.value)}
              placeholder={
                gp.stage === 'WRITING'
                  ? 'Ex: Tonton Marcel qui danse sur une friterie…'
                  : 'Décris ce que tu vois sur le dessin…'
              }
              className="w-full h-12 px-4 rounded-xl bg-slate-950 border border-slate-700 focus:border-pink-400 focus:outline-none text-base text-white placeholder:text-slate-500"
            />

            {gp.stage === 'WRITING' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-400">
                    Manque d’inspiration ?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const pick =
                        GARTIC_IDEA_STARTERS[
                          Math.floor(Math.random() * GARTIC_IDEA_STARTERS.length)
                        ];
                      if (pick) setTextDraft(pick);
                    }}
                    className="min-h-[40px] px-3 py-1.5 rounded-lg bg-pink-500/15 hover:bg-pink-500/25 border border-pink-400/40 text-xs font-bold text-pink-200 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    🎲 Idée aléatoire
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {GARTIC_IDEA_STARTERS.slice(0, 3).map((idea) => (
                    <button
                      key={idea}
                      type="button"
                      onClick={() => setTextDraft(idea)}
                      className="px-3 py-2 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-800 text-left text-[11px] text-slate-300 cursor-pointer"
                    >
                      💡 {idea}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={!textDraft.trim()}
              className="w-full min-h-[48px] rounded-xl bg-pink-500 hover:bg-pink-400 disabled:bg-slate-800 disabled:text-slate-500 text-white font-display font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Envoyer</span>
            </button>
          </form>
        </div>
      )}

      {gp.stage === 'DRAWING' && (
        <div className={`rounded-2xl border p-4 space-y-3 ${theme.surfaceClass}`}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold text-pink-300">
              🎨 Dessine cette phrase :
            </span>
            {secLeft !== null && (
              <span className="font-mono text-xs font-black text-pink-200">⏱ {secLeft} s</span>
            )}
          </div>

          <p className="p-3 rounded-xl bg-slate-950 border border-pink-400/40 font-display text-base font-extrabold text-white">
            « {priv?.gpMyPromptToDraw ?? 'Dessin libre !'} »
          </p>

          <canvas
            ref={initCanvasBg}
            width={320}
            height={214}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full aspect-[3/2] rounded-xl border border-slate-700 bg-slate-900 touch-none cursor-crosshair"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {GARTIC_COLORS.map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => setInkColor(col)}
                  aria-label={`Couleur ${col}`}
                  className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                    inkColor === col ? 'border-white scale-110' : 'border-slate-700'
                  }`}
                  style={{ backgroundColor: col }}
                />
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              {[3, 6, 12].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setBrushSize(sz)}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-bold cursor-pointer ${
                    brushSize === sz
                      ? 'bg-pink-500 text-white border-pink-400'
                      : 'bg-slate-950 border-slate-700 text-slate-300'
                  }`}
                >
                  {sz === 3 ? 'Fin' : sz === 6 ? 'Moyen' : 'Gros'}
                </button>
              ))}
              <button
                type="button"
                onClick={handleUndo}
                className="p-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 cursor-pointer"
                title="Annuler le dernier trait"
              >
                <Eraser className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="p-2 rounded-lg bg-slate-950 border border-slate-700 text-rose-300 cursor-pointer"
                title="Tout effacer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const canvas = canvasRef.current;
              if (!canvas) return;
              let url = canvas.toDataURL('image/jpeg', 0.35);
              if (url.length > 22000) {
                url = canvas.toDataURL('image/jpeg', 0.25);
              }
              onSend({ type: 'gp_submit_draw', dataUrl: url });
            }}
            className="w-full min-h-[48px] rounded-xl bg-pink-500 hover:bg-pink-400 text-white font-display font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Palette className="w-4 h-4" />
            <span>Envoyer mon dessin</span>
          </button>
        </div>
      )}

      {(gp.stage === 'REVEAL' || gp.stage === 'PODIUM') && (() => {
        const chain = gp.chains[gp.revealChainIdx] ?? gp.chains[0];
        const step = chain?.steps[gp.revealStepIdx];
        return (
          <div className={`rounded-2xl border p-5 space-y-3 ${theme.surfaceClass}`}>
            <p className="text-xs font-mono font-bold text-pink-300">
              📞 Révélation en direct sur l’écran central
            </p>
            {chain && (
              <p className="font-display text-lg font-extrabold text-white">
                Carnet de {chain.ownerName}
              </p>
            )}
            {step && (
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                <p className="text-xs font-bold text-pink-200">{step.authorName} :</p>
                {step.type === 'text' ? (
                  <p className="font-display text-base font-bold text-white">« {step.content} »</p>
                ) : step.content ? (
                  <img
                    src={step.content}
                    alt={step.authorName}
                    className="w-full rounded-lg border border-slate-700"
                  />
                ) : null}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
}

// =========================================================================
// 3. FAKE ARTIST GOES TO NEW YORK
// =========================================================================

function FakeArtistPlayerStage({
  roomState,
  playerId,
  fa,
  onSend,
}: {
  roomState: RoomPublicState;
  playerId: string;
  fa: FakeArtistPublicState;
  onSend: (msg: ClientMessage) => void;
}) {
  const theme = getGameTheme('fake_artist');
  const priv = roomState.partyPrivate;
  const myPlayer = fa.players.find((p) => p.id === playerId);
  const isMyTurn = fa.stage === 'DRAWING' && fa.activeDrawerId === playerId;

  const [revealWord, setRevealWord] = useState(false);
  const [draftPoints, setDraftPoints] = useState<Array<{ x: number; y: number }>>([]);
  const [isDrawingStroke, setIsDrawingStroke] = useState(false);
  const [selectedVote, setSelectedVote] = useState<string | null>(null);
  const [guessWord, setGuessWord] = useState('');
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    setDraftPoints([]);
    setIsDrawingStroke(false);
  }, [fa.activeDrawerId, fa.roundNumber, fa.stage]);

  const toSvgPoint = (e: ReactPointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return { x: 500, y: 350 };
    const rect = svg.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1000, Math.round(((e.clientX - rect.left) / rect.width) * 1000))),
      y: Math.max(0, Math.min(700, Math.round(((e.clientY - rect.top) / rect.height) * 700))),
    };
  };

  const samplePoints = (pts: Array<{ x: number; y: number }>) => {
    if (pts.length <= 55) return pts;
    const step = (pts.length - 1) / 54;
    const out: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < 54; i++) {
      out.push(pts[Math.round(i * step)]);
    }
    out.push(pts[pts.length - 1]);
    return out;
  };

  return (
    <div className="flex-1 flex flex-col gap-4">
      {/* Privacy Veil */}
      <div className={`rounded-2xl border p-4 space-y-3 ${theme.surfaceClass}`}>
        <button
          type="button"
          onClick={() => setRevealWord((v) => !v)}
          className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-slate-950 border border-orange-500/35 hover:border-orange-400 flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-orange-400 shrink-0" />
            <div>
              <p className="text-xs font-bold text-white">
                {revealWord
                  ? priv?.faMyIsFake
                    ? '🎭 Tu es le FAUX ARTISTE !'
                    : `🎨 Mot secret : ${priv?.faMyWord ?? '—'}`
                  : 'Mon mot secret (toucher pour afficher)'}
              </p>
              <p className="text-[11px] text-slate-400">
                {revealWord ? 'Touche pour masquer' : `Catégorie : ${fa.category}`}
              </p>
            </div>
          </div>
          {revealWord ? (
            <EyeOff className="w-4 h-4 text-slate-400 shrink-0" />
          ) : (
            <Eye className="w-4 h-4 text-orange-400 shrink-0" />
          )}
        </button>

        {revealWord && (
          <div className="p-3.5 rounded-xl bg-slate-950/90 border border-orange-400/50 text-xs space-y-1">
            {priv?.faMyIsFake ? (
              <p className="font-bold text-rose-300">
                🎭 Tu ne connais pas le mot ! Observe les traits des autres et blufe dans la catégorie « {fa.category} ».
              </p>
            ) : (
              <p className="font-bold text-emerald-300">
                🎨 Mot exact à dessiner par petits traits : « {priv?.faMyWord} ». Ne le rends pas trop évident pour le Faux Artiste !
              </p>
            )}
          </div>
        )}
      </div>

      {fa.stage === 'ROLE_REVEAL' && (
        <div className={`rounded-2xl border p-5 text-center space-y-4 ${theme.surfaceClass}`}>
          <h2 className="font-display text-xl font-extrabold text-white">
            Mémorise ton secret en haut
          </h2>
          <button
            type="button"
            disabled={myPlayer?.roleAcked}
            onClick={() => onSend({ type: 'fa_ack_role' })}
            className={`w-full min-h-[48px] px-5 py-3 rounded-xl font-display font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer ${
              myPlayer?.roleAcked
                ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300'
                : 'bg-orange-400 hover:bg-orange-300 text-slate-950'
            }`}
          >
            <Check className="w-4 h-4" />
            <span>
              {myPlayer?.roleAcked ? 'Prêt ! En attente des autres…' : 'J’ai vu mon secret'}
            </span>
          </button>
        </div>
      )}

      {fa.stage === 'DRAWING' && (
        <div className={`rounded-2xl border p-4 space-y-3 ${theme.surfaceClass}`}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold text-orange-300">
              {isMyTurn
                ? '✏️ À TOI : trace 1 seul trait continu !'
                : `⏳ Tour de ${fa.players.find((p) => p.id === fa.activeDrawerId)?.name ?? '…'}`}
            </span>
            <span className="text-xs font-mono text-slate-300">
              Tour {fa.roundNumber}/{fa.maxRounds}
            </span>
          </div>

          <svg
            ref={svgRef}
            viewBox="0 0 1000 700"
            onPointerDown={(e) => {
              if (!isMyTurn) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              setIsDrawingStroke(true);
              setDraftPoints([toSvgPoint(e)]);
            }}
            onPointerMove={(e) => {
              if (!isMyTurn || !isDrawingStroke) return;
              const pt = toSvgPoint(e);
              setDraftPoints((prev) => [...prev, pt]);
            }}
            onPointerUp={() => setIsDrawingStroke(false)}
            onPointerCancel={() => setIsDrawingStroke(false)}
            className={`w-full aspect-[10/7] rounded-xl border bg-slate-950 touch-none ${
              isMyTurn ? 'border-orange-400 cursor-crosshair' : 'border-slate-800'
            }`}
          >
            {fa.strokes.map((st, idx) => (
              <polyline
                key={idx}
                fill="none"
                stroke={st.color}
                strokeWidth={12}
                strokeLinecap="round"
                strokeLinejoin="round"
                points={st.points.map((pt) => `${pt.x},${pt.y}`).join(' ')}
              />
            ))}
            {draftPoints.length >= 2 && (
              <polyline
                fill="none"
                stroke={myPlayer?.color ?? '#FB923C'}
                strokeWidth={12}
                strokeLinecap="round"
                strokeLinejoin="round"
                points={draftPoints.map((pt) => `${pt.x},${pt.y}`).join(' ')}
              />
            )}
          </svg>

          {isMyTurn && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDraftPoints([])}
                className="min-h-[46px] px-4 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-slate-300 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Effacer</span>
              </button>
              <button
                type="button"
                disabled={draftPoints.length < 2}
                onClick={() =>
                  onSend({ type: 'fa_submit_stroke', points: samplePoints(draftPoints) })
                }
                className="flex-1 min-h-[46px] rounded-xl bg-orange-400 hover:bg-orange-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-display font-extrabold text-sm cursor-pointer"
              >
                Valider mon trait ✅
              </button>
            </div>
          )}
        </div>
      )}

      {fa.stage === 'VOTING' && (
        <div className={`rounded-2xl border p-5 space-y-4 ${theme.surfaceClass}`}>
          <h2 className="font-display text-lg font-extrabold text-white">
            🗳️ Qui est le Faux Artiste ?
          </h2>
          {myPlayer?.hasVoted ? (
            <p className="text-xs text-emerald-300 font-bold text-center py-4">
              ✅ Vote enregistré ! En attente du dépouillement…
            </p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2">
                {fa.players.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedVote(p.id)}
                    className={`min-h-[48px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer ${
                      selectedVote === p.id
                        ? 'bg-orange-400/25 border-orange-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-200'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0"
                      style={{ backgroundColor: p.color }}
                    />
                    <span className="truncate">{p.name}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={!selectedVote}
                onClick={() => selectedVote && onSend({ type: 'fa_vote', targetId: selectedVote })}
                className="w-full min-h-[48px] rounded-xl bg-orange-400 hover:bg-orange-300 disabled:bg-slate-800 text-slate-950 font-display font-extrabold text-sm cursor-pointer"
              >
                Voter contre ce joueur
              </button>
            </>
          )}
        </div>
      )}

      {fa.stage === 'LAST_CHANCE' && (
        <div className={`rounded-2xl border p-5 space-y-4 ${theme.surfaceClass}`}>
          {fa.pendingFakeId === playerId ? (
            <>
              <h2 className="font-display text-xl font-extrabold text-rose-300">
                🎭 Dernière chance : devine le mot exact !
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = guessWord.trim();
                  if (!clean) return;
                  onSend({ type: 'fa_fake_guess', word: clean });
                }}
                className="space-y-3"
              >
                <input
                  type="text"
                  maxLength={50}
                  value={guessWord}
                  onChange={(e) => setGuessWord(e.target.value)}
                  placeholder={`Mot dans la catégorie ${fa.category}…`}
                  className="w-full h-12 px-4 rounded-xl bg-slate-950 border border-slate-700 focus:border-orange-400 focus:outline-none text-base text-white"
                />
                <button
                  type="submit"
                  disabled={!guessWord.trim()}
                  className="w-full min-h-[48px] rounded-xl bg-orange-400 hover:bg-orange-300 disabled:bg-slate-800 text-slate-950 font-display font-extrabold text-sm cursor-pointer"
                >
                  Valider ma réponse 🎯
                </button>
              </form>
            </>
          ) : (
            <p className="text-center text-sm text-orange-200 font-semibold py-4">
              🎭 Le Faux Artiste tente de deviner le mot secret…
            </p>
          )}
        </div>
      )}

      {fa.stage === 'PODIUM' && (
        <div className={`rounded-2xl border p-5 space-y-3 text-center ${theme.surfaceClass}`}>
          <h2 className="font-display text-xl font-extrabold text-white">
            {fa.winnerSide === 'artists'
              ? '🎨 Victoire des Artistes !'
              : '🕵️ Victoire du Faux Artiste !'}
          </h2>
          <p className="text-xs font-bold text-orange-300">
            Mot secret : « {fa.secretWordOnPodium ?? '—'} »
          </p>
          {fa.winReason && <p className="text-xs text-slate-300">{fa.winReason}</p>}
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 4. JACKBOX (BarakBox · Quiplash)
// =========================================================================

function JackboxPlayerStage({
  roomState,
  playerId,
  jb,
  onSend,
}: {
  roomState: RoomPublicState;
  playerId: string;
  jb: JackboxPublicState;
  onSend: (msg: ClientMessage) => void;
}) {
  const theme = getGameTheme('jackbox');
  const priv = roomState.partyPrivate;
  const prompts = priv?.jbMyPrompts ?? [];
  const [answersMap, setAnswersMap] = useState<Record<string, string>>({});

  useEffect(() => {
    setAnswersMap({});
  }, [jb.roundNumber, jb.stage]);

  const activeMatchup = jb.matchups[jb.activeMatchupIdx] ?? null;
  const isCompetitor = Boolean(activeMatchup?.answers.some((a) => a.playerId === playerId));

  return (
    <div className="flex-1 flex flex-col gap-4">
      {jb.stage === 'WRITING' && (
        <div className={`rounded-2xl border p-5 space-y-4 ${theme.surfaceClass}`}>
          {priv?.jbMySubmitted ? (
            <div className="text-center py-6 space-y-2">
              <Check className="w-10 h-10 text-emerald-400 mx-auto" />
              <h2 className="font-display text-lg font-extrabold text-white">
                Répliques envoyées !
              </h2>
              <p className="text-xs text-slate-300">
                En attente des autres comiques ({jb.submittedPlayerIds.length}/{jb.players.length})…
              </p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const payload = prompts.map((pr) => ({
                  matchupId: pr.matchupId,
                  text: (answersMap[pr.matchupId] ?? '').trim(),
                }));
                onSend({ type: 'jb_submit_answers', answers: payload });
              }}
              className="space-y-4"
            >
              <p className="text-xs font-mono font-bold text-indigo-300">
                📺 Manche {jb.roundNumber}/{jb.totalRounds} · Trouve la réponse la plus drôle !
              </p>
              {prompts.map((pr, idx) => (
                <div key={pr.matchupId} className="space-y-1.5">
                  <label className="block text-xs font-bold text-white">
                    {idx + 1}. {pr.prompt}
                  </label>
                  <input
                    type="text"
                    maxLength={90}
                    value={answersMap[pr.matchupId] ?? ''}
                    onChange={(e) =>
                      setAnswersMap((prev) => ({ ...prev, [pr.matchupId]: e.target.value }))
                    }
                    placeholder="Ta punchline (max 90 car.)…"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-indigo-400 focus:outline-none text-sm text-white"
                  />
                </div>
              ))}
              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-indigo-400 hover:bg-indigo-300 text-slate-950 font-display font-extrabold text-sm cursor-pointer"
              >
                Envoyer mes punchlines 🚀
              </button>
            </form>
          )}
        </div>
      )}

      {jb.stage === 'VOTING' && activeMatchup && (
        <div className={`rounded-2xl border p-5 space-y-4 ${theme.surfaceClass}`}>
          <p className="text-xs font-mono font-bold text-indigo-300">
            Duel {jb.activeMatchupIdx + 1} / {jb.matchups.length}
          </p>
          <h2 className="font-display text-lg font-extrabold text-white">
            {activeMatchup.prompt}
          </h2>

          {isCompetitor && jb.players.length > 2 ? (
            <p className="text-xs text-indigo-200 font-semibold py-4 text-center">
              🎭 C’est TON duel ! Laisse les autres joueurs voter pour départager.
            </p>
          ) : priv?.jbMyVotedMatchup ? (
            <p className="text-xs text-emerald-300 font-bold py-4 text-center">
              ✅ Vote enregistré !
            </p>
          ) : (
            <div className="space-y-2.5">
              {activeMatchup.answers.map((ans, idx) => (
                <button
                  key={ans.playerId}
                  type="button"
                  onClick={() =>
                    onSend({
                      type: 'jb_vote',
                      matchupId: activeMatchup.id,
                      targetPlayerId: ans.playerId,
                    })
                  }
                  className="w-full min-h-[56px] p-4 rounded-xl bg-slate-950 hover:border-indigo-400 border border-slate-700 text-left cursor-pointer space-y-1"
                >
                  <p className="text-[11px] font-mono font-bold text-indigo-300">
                    Voter Réponse {idx === 0 ? 'A' : 'B'}
                  </p>
                  <p className="font-display text-base font-extrabold text-white">
                    « {ans.text} »
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {(jb.stage === 'MATCHUP_REVEAL' || jb.stage === 'PODIUM') && (
        <div className={`rounded-2xl border p-5 space-y-3 ${theme.surfaceClass}`}>
          <h2 className="font-display text-lg font-extrabold text-white text-center">
            {jb.stage === 'PODIUM' ? '📺 Podium BarakBox' : 'Classement en cours'}
          </h2>
          <div className="space-y-1.5">
            {[...jb.players]
              .sort((a, b) => b.score - a.score)
              .map((p, idx) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950/75 border border-slate-800 text-xs"
                >
                  <span className="font-bold text-white">
                    #{idx + 1} {p.name}
                  </span>
                  <span className="font-mono font-extrabold text-amber-300 tabular-nums">
                    {p.score} pts
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 5. BLOOKET (Barak'Quest · Course aux Coffres)
// =========================================================================

const BLOOKET_PAD_CLASSES = [
  'bg-rose-500/20 hover:bg-rose-500/35 border-rose-400/60 text-white',
  'bg-sky-500/20 hover:bg-sky-500/35 border-sky-400/60 text-white',
  'bg-emerald-500/20 hover:bg-emerald-500/35 border-emerald-400/60 text-white',
  'bg-amber-500/20 hover:bg-amber-500/35 border-amber-400/60 text-white',
];

function BlooketPlayerStage({
  roomState,
  playerId,
  bk,
  onSend,
}: {
  roomState: RoomPublicState;
  playerId: string;
  bk: BlooketPublicState;
  onSend: (msg: ClientMessage) => void;
}) {
  const theme = getGameTheme('blooket');
  const priv = roomState.partyPrivate;
  const myPlayer = bk.players.find((p) => p.id === playerId);
  const secLeft = useLiveCountdownSec(bk.endsAt);

  return (
    <div className="flex-1 flex flex-col gap-4">
      {/* Gold Status Bar */}
      <div className={`rounded-2xl border px-4 py-3 flex items-center justify-between gap-2 ${theme.surfaceClass}`}>
        <div className="flex items-center gap-3">
          <span className="font-mono text-base font-black text-yellow-300 inline-flex items-center gap-1.5">
            <Coins className="w-4 h-4" />
            <span>{(myPlayer?.score ?? 100).toLocaleString('fr-FR')}</span>
          </span>
          {(myPlayer?.streak ?? 0) >= 2 && (
            <span className="text-xs font-bold text-orange-300 inline-flex items-center gap-0.5">
              <Flame className="w-3.5 h-3.5" /> {myPlayer?.streak}
            </span>
          )}
        </div>
        {bk.stage === 'PLAYING' && secLeft !== null && (
          <span className="font-mono text-xs font-black text-yellow-200 tabular-nums">
            ⏱ {secLeft} s
          </span>
        )}
        {bk.stage === 'PLAYING' && secLeft === null && (
          <span className="font-mono text-xs font-bold text-yellow-200">
            ∞ Sans timer
          </span>
        )}
      </div>

      {priv?.bkMyLastResult && (
        <div className="px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-yellow-400/40 text-xs font-bold text-yellow-200 text-center">
          {priv.bkMyLastResult}
        </div>
      )}

      {bk.stage === 'PLAYING' && (
        <>
          {priv?.bkMyTargetPending ? (
            <div className={`rounded-2xl border p-5 space-y-3 ${theme.surfaceClass}`}>
              <h2 className="font-display text-lg font-extrabold text-white text-center">
                {priv.bkMyTargetPending === 'steal_25'
                  ? '🏴‍☠️ Choisis à qui voler 25 % d’Or !'
                  : '🔄 Choisis avec qui ÉCHANGER tout ton Or !'}
              </h2>
              <div className="space-y-2">
                {bk.players
                  .filter((p) => p.id !== playerId)
                  .sort((a, b) => b.score - a.score)
                  .map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onSend({ type: 'bk_pick_target', targetPlayerId: p.id })}
                      className="w-full min-h-[50px] px-4 py-2.5 rounded-xl bg-slate-950 hover:border-yellow-400 border border-slate-700 flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <PlayerAvatar avatar={p.avatar} alt={p.name} size="sm" />
                        <span className="font-bold text-white truncate">{p.name}</span>
                      </div>
                      <span className="font-mono text-xs font-extrabold text-yellow-300 shrink-0">
                        🪙 {p.score.toLocaleString('fr-FR')}
                      </span>
                    </button>
                  ))}
              </div>
            </div>
          ) : priv?.bkMyChestPending ? (
            <div className={`rounded-2xl border p-5 space-y-4 text-center ${theme.surfaceClass}`}>
              <Sparkles className="w-8 h-8 text-yellow-300 mx-auto" />
              <h2 className="font-display text-xl font-extrabold text-white">
                Ouvre 1 Coffre Mystère !
              </h2>
              <div className="grid grid-cols-3 gap-2.5">
                {([0, 1, 2] as const).map((chestIdx) => (
                  <button
                    key={chestIdx}
                    type="button"
                    onClick={() => onSend({ type: 'bk_pick_chest', chestIndex: chestIdx })}
                    className="min-h-[104px] p-3 rounded-2xl bg-yellow-400/15 hover:bg-yellow-400/30 border border-yellow-400/60 flex flex-col items-center justify-center gap-2 cursor-pointer"
                  >
                    <span className="text-3xl" aria-hidden="true">
                      🧰
                    </span>
                    <span className="text-xs font-extrabold text-yellow-200">
                      Coffre {chestIdx + 1}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : priv?.bkMyQuestion ? (
            <div className={`rounded-2xl border p-5 space-y-4 ${theme.surfaceClass}`}>
              <p className="text-xs font-mono font-bold text-yellow-300">
                Question #{(priv.bkMyQuestionIndex ?? 0) + 1} · {priv.bkMyQuestion.theme}
              </p>
              <h2 className="font-display text-lg font-extrabold text-white leading-snug">
                {priv.bkMyQuestion.prompt}
              </h2>
              <div className="grid grid-cols-1 gap-2.5">
                {priv.bkMyQuestion.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      onSend({
                        type: 'bk_answer',
                        questionIndex: priv.bkMyQuestionIndex ?? 0,
                        answerIndex: idx as 0 | 1 | 2 | 3,
                      })
                    }
                    className={`min-h-[50px] px-4 py-3 rounded-xl border text-left text-sm font-bold cursor-pointer ${
                      BLOOKET_PAD_CLASSES[idx % BLOOKET_PAD_CLASSES.length]
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </>
      )}

      {bk.stage === 'PODIUM' && (
        <div className={`rounded-2xl border p-5 space-y-3 ${theme.surfaceClass}`}>
          <h2 className="font-display text-xl font-extrabold text-white text-center">
            🏴‍☠️ Fin de Barak’Quest !
          </h2>
          <div className="space-y-1.5">
            {[...bk.players]
              .sort((a, b) => b.score - a.score)
              .map((p, idx) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950/75 border border-slate-800 text-xs"
                >
                  <span className="font-bold text-white">
                    #{idx + 1} {p.name}
                  </span>
                  <span className="font-mono font-extrabold text-yellow-300 tabular-nums">
                    🪙 {p.score.toLocaleString('fr-FR')}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// EXPORT ROUTER
// =========================================================================

export function NewPartyPlayerStage({
  roomState,
  playerId,
  onSend,
}: NewPartyPlayerStageProps) {
  const party = roomState.partyState;
  if (!party) return null;

  if (party.game === 'time_bomb') {
    return (
      <TimeBombPlayerStage
        roomState={roomState}
        playerId={playerId}
        tb={party.timeBomb}
        onSend={onSend}
      />
    );
  }
  if (party.game === 'gartic_phone') {
    return (
      <GarticPhonePlayerStage
        roomState={roomState}
        gp={party.garticPhone}
        onSend={onSend}
      />
    );
  }
  if (party.game === 'fake_artist') {
    return (
      <FakeArtistPlayerStage
        roomState={roomState}
        playerId={playerId}
        fa={party.fakeArtist}
        onSend={onSend}
      />
    );
  }
  if (party.game === 'jackbox') {
    return (
      <JackboxPlayerStage
        roomState={roomState}
        playerId={playerId}
        jb={party.jackbox}
        onSend={onSend}
      />
    );
  }
  if (party.game === 'blooket') {
    return (
      <BlooketPlayerStage
        roomState={roomState}
        playerId={playerId}
        bk={party.blooket}
        onSend={onSend}
      />
    );
  }
  return null;
}
