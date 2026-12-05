import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  HelpCircle,
  Lock,
  Moon,
  NotebookPen,
  Scale,
  Send,
  Shield,
  Skull,
  Sparkles,
  Sun,
  Vote,
} from 'lucide-react';
import { LOUP_GAROU_ROLES_META } from '../../shared/partyData';
import type {
  ClientMessage,
  CodenamesCardColor,
  CodenamesPublicState,
  LgWolfSignal,
  LoupGarouPublicState,
  MoutonPublicState,
  QuiSuisJePublicState,
  RoomPublicState,
} from '../../shared/types';
import { PlayerAvatar } from './PlayerAvatar';

interface PartyPlayerStageProps {
  roomState: RoomPublicState;
  playerId: string;
  onSend: (msg: ClientMessage) => void;
}

function getColorClasses(color: CodenamesCardColor | null, revealed: boolean) {
  if (!color) {
    return 'bg-slate-900 border-slate-700 text-white hover:border-amber-400';
  }
  const suffix = revealed ? 'opacity-95' : 'opacity-85 ring-1 ring-white/25';
  if (color === 'red') return `bg-rose-600/90 border-rose-400 text-white ${suffix}`;
  if (color === 'blue') return `bg-sky-600/90 border-sky-400 text-white ${suffix}`;
  if (color === 'assassin') return `bg-slate-950 border-rose-500 text-rose-300 ${suffix}`;
  return `bg-amber-900/50 border-amber-500/50 text-amber-100 ${suffix}`;
}

function MoutonPlayerStage({
  roomState,
  playerId,
  m,
  onSend,
}: {
  roomState: RoomPublicState;
  playerId: string;
  m: MoutonPublicState;
  onSend: (msg: ClientMessage) => void;
}) {
  const [draft, setDraft] = useState('');
  const [localSubmittedText, setLocalSubmittedText] = useState<string | null>(null);
  const me = roomState.players.find((p) => p.id === playerId);
  const mySaved = roomState.partyPrivate?.moutonMyAnswer ?? localSubmittedText;
  const isSubmitted = m.submittedPlayerIds.includes(playerId);
  const amBlackSheep = m.blackSheepPlayerId === playerId;
  const wonRound = m.roundWinnersIds.includes(playerId);

  useEffect(() => {
    setDraft('');
    setLocalSubmittedText(null);
  }, [m.roundIndex, m.stage === 'WRITING' ? 1 : 0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    setLocalSubmittedText(cleaned);
    onSend({ type: 'mouton_submit', answer: cleaned });
  };

  return (
    <div className="flex-1 flex flex-col gap-4">
      <div className="bg-slate-900 border border-emerald-500/35 rounded-2xl p-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-mono font-bold text-emerald-400">
            Manche {Math.min(m.roundIndex + 1, m.totalRounds)} / {m.totalRounds} ·{' '}
            {m.promptTheme}
          </p>
          <p className="font-display text-base sm:text-lg font-extrabold text-white mt-0.5">
            {m.prompt}
          </p>
        </div>
        <div className="text-right shrink-0">
          <p className="font-mono text-lg font-extrabold text-emerald-400 tabular-nums">
            {me?.score ?? 0} pt{(me?.score ?? 0) > 1 ? 's' : ''}
          </p>
          {amBlackSheep && (
            <p className="text-[11px] font-bold text-rose-300">🖤 Mouton Noir</p>
          )}
        </div>
      </div>

      {m.stage === 'WRITING' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          {isSubmitted ? (
            <div className="text-center space-y-3 py-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center mx-auto">
                <Check className="w-7 h-7" />
              </div>
              <h2 className="font-display text-xl font-extrabold text-white">
                Réponse secrète envoyée !
              </h2>
              {mySaved && (
                <p className="text-base font-bold text-emerald-300">« {mySaved} »</p>
              )}
              <p className="text-xs text-slate-400">
                On attend les autres moutons ({m.submittedPlayerIds.length}/
                {roomState.players.length})…
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <label
                htmlFor="mouton-answer-input"
                className="block text-xs font-semibold text-slate-300"
              >
                Écris la réponse la plus évidente pour tout le monde
              </label>
              <input
                id="mouton-answer-input"
                type="text"
                maxLength={80}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Tape ta réponse ici…"
                className="w-full h-12 px-4 rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-400 focus:outline-none text-base text-white placeholder:text-slate-500"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-display text-base font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Valider ma réponse</span>
              </button>
            </form>
          )}
        </div>
      )}

      {m.stage === 'GROUPING' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <h2 className="font-display text-lg font-extrabold text-white">
            Regroupement en cours sur le grand écran…
          </h2>
          <div className="space-y-2">
            {m.groups.map((grp) => (
              <div
                key={grp.id}
                className="px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-2 text-sm"
              >
                <span className="font-bold text-white">« {grp.label} »</span>
                <span className="font-mono text-xs text-emerald-400 tabular-nums">
                  {grp.entries.length} vote{grp.entries.length > 1 ? 's' : ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {m.stage === 'REVEAL' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div
            className={`p-4 rounded-xl border text-center ${
              wonRound
                ? 'bg-emerald-950/50 border-emerald-500/60 text-emerald-200'
                : amBlackSheep
                  ? 'bg-rose-950/50 border-rose-500/60 text-rose-200'
                  : 'bg-slate-950/70 border-slate-800 text-slate-200'
            }`}
          >
            <p className="font-display text-xl font-extrabold text-white">
              {wonRound
                ? 'Bravo ! +1 point dans le troupeau !'
                : amBlackSheep
                  ? '🖤 Aïe ! Tu récupères le Mouton Noir !'
                  : 'Pas dans la majorité cette fois-ci.'}
            </p>
          </div>
          <div className="space-y-2">
            {m.groups.map((grp) => (
              <div
                key={grp.id}
                className={`px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-2 text-sm ${
                  grp.isMajority
                    ? 'bg-emerald-950/40 border-emerald-400/70'
                    : grp.isBlackSheep
                      ? 'bg-rose-950/40 border-rose-500/60'
                      : 'bg-slate-950/70 border-slate-800'
                }`}
              >
                <span className="font-bold text-white">« {grp.label} »</span>
                <span className="text-xs text-slate-300">
                  {grp.entries.map((e) => e.playerName).join(', ')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {m.stage === 'PODIUM' && (
        <div className="bg-slate-900 border border-emerald-400/50 rounded-2xl p-5 text-center space-y-4">
          <h2 className="font-display text-2xl font-extrabold text-white">
            {m.winnerIds.includes(playerId)
              ? '👑 Tu remportes Mouton Baraki !'
              : amBlackSheep
                ? '🖤 Tu finis avec le Mouton Noir !'
                : 'Fin de partie Mouton Baraki'}
          </h2>
          <div className="space-y-2 text-left">
            {[...roomState.players]
              .sort((a, b) => b.score - a.score)
              .map((p, idx) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950/70 border border-slate-800 text-sm"
                >
                  <span className="font-semibold text-white">
                    {idx + 1}. {p.name}
                    {m.blackSheepPlayerId === p.id ? ' 🖤' : ''}
                  </span>
                  <span className="font-mono font-bold text-emerald-400 tabular-nums">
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

function CodenamesPlayerStage({
  roomState,
  playerId,
  cn,
  onSend,
}: {
  roomState: RoomPublicState;
  playerId: string;
  cn: CodenamesPublicState;
  onSend: (msg: ClientMessage) => void;
}) {
  const [clueWord, setClueWord] = useState('');
  const [clueCount, setClueCount] = useState(2);
  const [showSpyKey, setShowSpyKey] = useState(false);

  const me = roomState.players.find((p) => p.id === playerId);
  const myTeam = me?.partyTeam ?? 'red';
  const isSpymaster = me?.partyRole === 'spymaster';
  const spyColors = roomState.partyPrivate?.codenamesSpyColors ?? null;
  const isMyTeamsTurn = cn.turnTeam === myTeam;
  const teamAgentsCount = roomState.players.filter(
    (p) => p.partyTeam === myTeam && p.partyRole !== 'spymaster'
  ).length;
  const canIGuess =
    cn.stage === 'GUESS' &&
    isMyTeamsTurn &&
    (!isSpymaster || teamAgentsCount === 0);

  const handleClueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = clueWord.trim();
    if (!clean) return;
    onSend({ type: 'codenames_give_clue', word: clean, count: clueCount });
    setClueWord('');
  };

  return (
    <div className="flex-1 flex flex-col gap-4">
      {/* Header Status */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-lg text-xs font-extrabold ${
              myTeam === 'red'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50'
                : 'bg-sky-500/20 text-sky-300 border border-sky-500/50'
            }`}
          >
            {myTeam === 'red' ? '🔴 Rouge' : '🔵 Bleu'} ·{' '}
            {isSpymaster ? '🕶️ Maître-Espion' : '🕵️ Agent'}
          </span>
        </div>

        <div className="font-mono text-xs font-bold tabular-nums flex items-center gap-3">
          <span className="text-rose-300">R: {cn.redRemaining}</span>
          <span className="text-sky-300">B: {cn.blueRemaining}</span>
        </div>
      </div>

      {/* Team/Role adjustment on PODIUM */}
      {cn.stage === 'PODIUM' && (
        <div className="bg-slate-900 border border-amber-400/50 rounded-2xl p-4 text-center space-y-3">
          <h2 className="font-display text-xl font-extrabold text-white">
            {cn.winnerTeam === myTeam
              ? '🏆 Victoire de ton équipe !'
              : '💀 Victoire de l’équipe adverse'}
          </h2>
          {cn.winReason && <p className="text-xs text-slate-300">{cn.winReason}</p>}
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() =>
                onSend({
                  type: 'codenames_set_team',
                  team: myTeam === 'red' ? 'blue' : 'red',
                })
              }
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white cursor-pointer"
            >
              Changer d’équipe
            </button>
            <button
              type="button"
              onClick={() => onSend({ type: 'codenames_toggle_spymaster' })}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-amber-300 cursor-pointer"
            >
              {isSpymaster ? 'Passer Agent' : 'Devenir Maître-Espion'}
            </button>
          </div>
        </div>
      )}

      {/* Active Turn Banner */}
      {cn.stage !== 'PODIUM' && (
        <div
          className={`rounded-2xl p-3.5 border text-center ${
            isMyTeamsTurn
              ? myTeam === 'red'
                ? 'bg-rose-950/45 border-rose-500/60'
                : 'bg-sky-950/45 border-sky-500/60'
              : 'bg-slate-900 border-slate-800'
          }`}
        >
          {cn.stage === 'CLUE' ? (
            <p className="text-sm font-bold text-white">
              {isMyTeamsTurn
                ? isSpymaster
                  ? 'À toi d’envoyer un indice en 1 mot !'
                  : 'Ton Maître-Espion réfléchit à un indice…'
                : `Tour de l’équipe ${cn.turnTeam === 'red' ? 'Rouge' : 'Bleue'} (indice en cours)`}
            </p>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-left">
                <p className="text-[11px] text-slate-300">
                  Indice {cn.turnTeam === 'red' ? 'Rouge' : 'Bleu'} ·{' '}
                  {Math.max(0, cn.maxGuessesThisTurn - cn.guessesUsedThisTurn)} essai(s)
                  restant(s)
                </p>
                <p className="font-display text-xl font-black text-white">
                  {cn.clueWord} ·{' '}
                  <span className="font-mono text-amber-300">{cn.clueCount}</span>
                </p>
              </div>
              {canIGuess && (
                <button
                  type="button"
                  onClick={() => onSend({ type: 'codenames_end_turn' })}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white cursor-pointer"
                >
                  Fin du tour
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Spymaster Clue Form */}
      {cn.stage === 'CLUE' && isMyTeamsTurn && isSpymaster && (
        <form
          onSubmit={handleClueSubmit}
          className="bg-slate-900 border border-amber-400/50 rounded-2xl p-4 space-y-3"
        >
          <div className="grid grid-cols-12 gap-2">
            <input
              type="text"
              maxLength={30}
              value={clueWord}
              onChange={(e) => setClueWord(e.target.value.replace(/\s+/g, ''))}
              placeholder="1 MOT INDICE"
              className="col-span-8 h-12 px-3 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none font-display font-bold uppercase text-white"
            />
            <select
              value={clueCount}
              onChange={(e) => setClueCount(Number(e.target.value))}
              aria-label="Nombre de mots liés"
              className="col-span-4 h-12 px-3 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono font-bold text-center"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={!clueWord.trim()}
            className="w-full min-h-[46px] rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-display font-extrabold text-sm cursor-pointer"
          >
            Envoyer l’indice à la table
          </button>
        </form>
      )}

      {/* Spymaster Privacy Keycard Toggle */}
      {isSpymaster && spyColors && spyColors.length === 25 && (
        <button
          type="button"
          onClick={() => setShowSpyKey((v) => !v)}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 border border-amber-400/50 text-xs font-bold text-amber-300 flex items-center justify-between gap-2 cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <Shield className="w-4 h-4" />
            <span>
              {showSpyKey
                ? 'Masquer ma grille secrète (anti-triche)'
                : 'Afficher ma clé secrète de Maître-Espion'}
            </span>
          </span>
          {showSpyKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      )}

      {/* Interactive 5x5 Word Grid */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 sm:p-4">
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {cn.cards.map((card, idx) => {
            const secretColor =
              cn.stage === 'PODIUM' && cn.fullColorsOnPodium
                ? cn.fullColorsOnPodium[idx]
                : isSpymaster && showSpyKey && spyColors
                  ? spyColors[idx]
                  : null;
            const displayColor = card.revealed ? card.revealedColor : secretColor;
            const clickable = canIGuess && !card.revealed;

            return (
              <button
                key={`${cn.boardId}-p-${idx}`}
                type="button"
                disabled={!clickable}
                onClick={() => onSend({ type: 'codenames_guess', cardIndex: idx })}
                className={`min-h-[54px] sm:min-h-[64px] rounded-xl border p-1 flex flex-col items-center justify-center text-center transition-transform ${getColorClasses(
                  displayColor,
                  card.revealed
                )} ${
                  clickable
                    ? 'active:scale-95 cursor-pointer ring-1 ring-amber-400/40'
                    : 'cursor-default'
                }`}
              >
                <span className="text-[10px] sm:text-xs font-extrabold leading-tight break-words">
                  {card.word}
                </span>
                {displayColor === 'assassin' && (
                  <span className="text-[10px]" aria-hidden="true">
                    💀
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

type SuspicionMark = 'neutral' | 'safe' | 'sus' | 'wolf';

const SUSPICION_ORDER: SuspicionMark[] = ['neutral', 'safe', 'sus', 'wolf'];

const SUSPICION_META: Record<
  SuspicionMark,
  { label: string; badgeClass: string; cardClass: string }
> = {
  neutral: {
    label: 'Noter',
    badgeClass: 'bg-slate-800 text-slate-400',
    cardClass: 'bg-slate-950 border-slate-800 text-slate-200',
  },
  safe: {
    label: '😇 Fiable',
    badgeClass: 'bg-emerald-500/20 text-emerald-300',
    cardClass: 'bg-emerald-950/35 border-emerald-500/45 text-white',
  },
  sus: {
    label: '🤔 Louche',
    badgeClass: 'bg-amber-500/20 text-amber-300',
    cardClass: 'bg-amber-950/35 border-amber-500/45 text-white',
  },
  wolf: {
    label: '🐺 Loup',
    badgeClass: 'bg-rose-500/25 text-rose-300',
    cardClass: 'bg-rose-950/40 border-rose-500/55 text-white',
  },
};

const WOLF_SIGNAL_META: Record<LgWolfSignal, { label: string; chip: string }> = {
  target: { label: '🎯 Cible', chip: 'bg-rose-500/20 border-rose-400/50 text-rose-200' },
  ok: { label: '👍 OK', chip: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200' },
  risky: { label: '⚠️ Risqué', chip: 'bg-amber-500/20 border-amber-400/50 text-amber-200' },
  switch: { label: '🔄 Changer', chip: 'bg-indigo-500/20 border-indigo-400/50 text-indigo-200' },
};

function LoupGarouPlayerStage({
  roomState,
  playerId,
  lg,
  onSend,
}: {
  roomState: RoomPublicState;
  playerId: string;
  lg: LoupGarouPublicState;
  onSend: (msg: ClientMessage) => void;
}) {
  const storageKey = `barakquiz:lgMarks:${roomState.roomCode}`;
  const [revealRole, setRevealRole] = useState(false);
  const [selected1, setSelected1] = useState<string | null>(null);
  const [selected2, setSelected2] = useState<string | null>(null);
  const [witchChoice, setWitchChoice] = useState<string | null>(null);
  const [wolfSignal, setWolfSignal] = useState<LgWolfSignal>('target');
  const [suspicionMarks, setSuspicionMarks] = useState<Record<string, SuspicionMark>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = window.sessionStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as Record<string, SuspicionMark>) : {};
    } catch {
      return {};
    }
  });

  const cycleSuspicionMark = (targetId: string) => {
    setSuspicionMarks((prev) => {
      const current = prev[targetId] ?? 'neutral';
      const next = SUSPICION_ORDER[(SUSPICION_ORDER.indexOf(current) + 1) % SUSPICION_ORDER.length];
      const updated = { ...prev, [targetId]: next };
      if (typeof window !== 'undefined') {
        try {
          window.sessionStorage.setItem(storageKey, JSON.stringify(updated));
        } catch {
          // ignore storage failure
        }
      }
      return updated;
    });
  };

  const priv = roomState.partyPrivate;
  const myRole = priv?.lgSecretRole ?? null;
  const roleMeta = myRole ? LOUP_GAROU_ROLES_META[myRole] : null;
  const myPlayer = lg.players.find((p) => p.id === playerId);
  const alivePlayers = lg.players.filter((p) => p.alive);
  const isAlive = myPlayer?.alive ?? true;

  const isNightStage =
    lg.stage === 'NIGHT_CUPIDON' ||
    lg.stage === 'NIGHT_VOYANTE' ||
    lg.stage === 'NIGHT_LOUPS' ||
    lg.stage === 'NIGHT_SORCIERE';

  const isActingRole =
    (lg.stage === 'NIGHT_CUPIDON' && myRole === 'cupidon') ||
    (lg.stage === 'NIGHT_VOYANTE' && myRole === 'voyante') ||
    (lg.stage === 'NIGHT_LOUPS' && myRole === 'loup') ||
    (lg.stage === 'NIGHT_SORCIERE' && myRole === 'sorciere');

  useEffect(() => {
    setSelected1(null);
    setSelected2(null);
    setWitchChoice(null);
    setWolfSignal('target');
  }, [lg.stage, lg.nightNumber]);

  return (
    <div className="flex-1 flex flex-col gap-4">
      {/* Press-to-peek / Toggle Privacy Shield */}
      <div className="bg-slate-900 border border-rose-500/35 rounded-2xl p-4 space-y-3">
        <button
          type="button"
          onPointerDown={() => setRevealRole(true)}
          onPointerUp={() => setRevealRole(false)}
          onPointerLeave={() => setRevealRole(false)}
          onClick={() => setRevealRole((v) => !v)}
          className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 hover:border-rose-400/60 flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-rose-400 shrink-0" />
            <div>
              <p className="text-xs font-bold text-white">
                {revealRole && roleMeta
                  ? `${roleMeta.emoji} ${roleMeta.name}`
                  : 'Mon rôle secret (maintenir ou toucher)'}
              </p>
              <p className="text-[11px] text-slate-400">
                {revealRole ? 'Touche pour masquer' : 'Cache activé anti-curieux'}
              </p>
            </div>
          </div>
          {revealRole ? (
            <EyeOff className="w-4 h-4 text-slate-400 shrink-0" />
          ) : (
            <Eye className="w-4 h-4 text-rose-400 shrink-0" />
          )}
        </button>

        {revealRole && roleMeta && (
          <div className={`p-3.5 rounded-xl border text-xs space-y-2 ${roleMeta.accentClass}`}>
            <p className="font-bold text-sm text-white">
              {roleMeta.emoji} {roleMeta.name} ({roleMeta.classicName})
            </p>
            <p className="text-slate-200 leading-relaxed">{roleMeta.description}</p>
            {priv?.lgWolfAllies && priv.lgWolfAllies.length > 0 && (
              <p className="font-bold text-rose-200">
                Tes compères Baraki-Garous : {priv.lgWolfAllies.join(', ')}
              </p>
            )}
            {priv?.lgLoverName && (
              <p className="font-bold text-pink-200">
                💘 Tu es amoureux/se de : {priv.lgLoverName}
              </p>
            )}
            {priv?.lgPeekInfo && (
              <p className="font-bold text-violet-200">🔮 {priv.lgPeekInfo}</p>
            )}
          </div>
        )}
      </div>

      {/* ROLE_REVEAL */}
      {lg.stage === 'ROLE_REVEAL' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-center space-y-4">
          <h2 className="font-display text-xl font-extrabold text-white">
            Mémorise ton rôle en haut de l’écran
          </h2>
          <p className="text-xs text-slate-300">
            Une fois que tu as vu ta carte en cachette et refermé le volet, confirme
            ci-dessous.
          </p>
          <button
            type="button"
            disabled={myPlayer?.roleAcked}
            onClick={() => onSend({ type: 'lg_ack_role' })}
            className={`w-full min-h-[48px] px-5 py-3 rounded-xl font-display font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer ${
              myPlayer?.roleAcked
                ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300'
                : 'bg-rose-500 hover:bg-rose-400 text-white'
            }`}
          >
            <Check className="w-4 h-4" />
            <span>
              {myPlayer?.roleAcked
                ? 'Rôle mémorisé ! On attend la nuit…'
                : 'J’ai mémorisé mon rôle'}
            </span>
          </button>
        </div>
      )}

      {/* DEAD SPECTATOR */}
      {!isAlive && lg.stage !== 'HUNTER_SHOT' && lg.stage !== 'PODIUM' && (
        <div className="bg-slate-900 border border-rose-500/40 rounded-2xl p-5 text-center space-y-2">
          <Skull className="w-9 h-9 text-rose-400 mx-auto" />
          <h2 className="font-display text-xl font-extrabold text-white">
            Tu es tombé à Barakiville
          </h2>
          {myPlayer?.deathCause && (
            <p className="text-xs text-rose-300">{myPlayer.deathCause}</p>
          )}
          <p className="text-xs text-slate-400">
            Garde le silence jusqu’au verdict final et observe la table !
          </p>
        </div>
      )}

      {/* UNIFIED NIGHT SCREEN (EYES OPEN — IDENTICAL ACROSS ALL PHASES & ROLES) */}
      {isNightStage && isAlive && (() => {
        const targetPool = alivePlayers.filter((p) => p.id !== playerId);

        const witchOptions: Array<{ id: string; label: string }> = [];
        if (lg.witchHealAvailable && priv?.lgWitchVictimName) {
          witchOptions.push({
            id: 'save',
            label: `Sauver ${priv.lgWitchVictimName}`,
          });
        }
        witchOptions.push({ id: 'skip', label: 'Ne rien faire' });
        if (lg.witchPoisonAvailable) {
          for (const p of targetPool) {
            witchOptions.push({ id: `poison:${p.id}`, label: `☠️ ${p.name}` });
          }
        }

        return (
          <div className="bg-slate-900 border border-indigo-500/40 rounded-2xl p-5 space-y-4">
            {priv?.lgMyNightDone ? (
              <div className="text-center py-6 space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 text-indigo-300 flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6" />
                </div>
                <p className="font-display text-lg font-extrabold text-white">
                  Validation enregistrée
                </p>
                <p className="text-xs text-slate-300">
                  En attente que toute la table valide cette phase…
                </p>
                <p className="text-[11px] text-slate-400">
                  Ton volet « Mon rôle secret » en haut reste consultable à tout moment.
                </p>
              </div>
            ) : !isActingRole ? (
              <>
                <div className="space-y-1">
                  <p className="text-xs font-mono font-bold text-indigo-300 flex items-center gap-1.5">
                    <NotebookPen className="w-3.5 h-3.5" />
                    <span>🌙 Phase nocturne · Carnet &amp; validation</span>
                  </p>
                  <h2 className="font-display text-lg font-extrabold text-white">
                    Note tes soupçons (100 % privé)
                  </h2>
                  <p className="text-xs text-slate-300">
                    Touche un joueur pour noter ton intuition en local pendant la phase, puis
                    valide ci-dessous au même rythme que les autres.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {targetPool.map((p) => {
                    const mark = suspicionMarks[p.id] ?? 'neutral';
                    const meta = SUSPICION_META[mark];
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => cycleSuspicionMark(p.id)}
                        className={`min-h-[46px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 cursor-pointer ${meta.cardClass}`}
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <PlayerAvatar avatar={p.avatar} alt={p.name} size="xs" />
                          <span className="truncate">{p.name}</span>
                        </div>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => onSend({ type: 'lg_night_action', targetId: 'decoy' })}
                  className="w-full min-h-[48px] rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-display font-extrabold text-sm cursor-pointer"
                >
                  Je ne vote pas (valider la phase)
                </button>
              </>
            ) : lg.stage === 'NIGHT_CUPIDON' ? (
              <>
                <div className="space-y-1">
                  <p className="text-xs font-mono font-bold text-indigo-300">
                    🌙 Phase nocturne · Ton choix secret
                  </p>
                  <h2 className="font-display text-lg font-extrabold text-white">
                    💘 Choisir 2 Amoureux
                  </h2>
                  <p className="text-xs text-slate-300">
                    Sélectionne 2 joueurs à unir puis confirme en bas.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {alivePlayers.map((p) => {
                    const picked = selected1 === p.id || selected2 === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          if (selected1 === p.id) setSelected1(null);
                          else if (selected2 === p.id) setSelected2(null);
                          else if (!selected1) setSelected1(p.id);
                          else if (!selected2) setSelected2(p.id);
                          else setSelected2(p.id);
                        }}
                        className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer ${
                          picked
                            ? 'bg-indigo-500/25 border-indigo-400 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-300'
                        }`}
                      >
                        <PlayerAvatar avatar={p.avatar} alt={p.name} size="xs" />
                        <span className="truncate">{p.name}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={!selected1 || !selected2 || selected1 === selected2}
                  onClick={() =>
                    selected1 &&
                    selected2 &&
                    onSend({
                      type: 'lg_night_action',
                      targetId: selected1,
                      target2Id: selected2,
                    })
                  }
                  className="w-full min-h-[48px] rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:bg-slate-800 disabled:text-slate-500 text-white font-display font-extrabold text-sm cursor-pointer"
                >
                  Valider les 2 Amoureux
                </button>
              </>
            ) : lg.stage === 'NIGHT_VOYANTE' ? (
              <>
                <div className="space-y-1">
                  <p className="text-xs font-mono font-bold text-indigo-300">
                    🌙 Phase nocturne · Ton choix secret
                  </p>
                  <h2 className="font-display text-lg font-extrabold text-white">
                    🔮 Espionner un rôle
                  </h2>
                  <p className="text-xs text-slate-300">
                    Sélectionne 1 joueur pour voir sa carte secrète puis confirme.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {targetPool.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelected1(p.id)}
                      className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer ${
                        selected1 === p.id
                          ? 'bg-indigo-500/25 border-indigo-400 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-300'
                      }`}
                    >
                      <PlayerAvatar avatar={p.avatar} alt={p.name} size="xs" />
                      <span className="truncate">{p.name}</span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={!selected1}
                  onClick={() =>
                    selected1 && onSend({ type: 'lg_night_action', targetId: selected1 })
                  }
                  className="w-full min-h-[48px] rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:bg-slate-800 disabled:text-slate-500 text-white font-display font-extrabold text-sm cursor-pointer"
                >
                  Révéler son vrai rôle
                </button>
              </>
            ) : lg.stage === 'NIGHT_LOUPS' ? (() => {
              const proposals = priv?.lgWolfProposals ?? [];
              const consensus = priv?.lgWolfConsensus ?? null;
              return (
                <>
                  <div className="space-y-1">
                    <p className="text-xs font-mono font-bold text-rose-300">
                      🌙 Phase nocturne · Concertation secrète des Loups
                    </p>
                    <h2 className="font-display text-lg font-extrabold text-white">
                      🐺 Accorder la proie en silence
                    </h2>
                    <p className="text-xs text-slate-300">
                      Propose une cible à tes compères (visible uniquement par la meute)
                      puis verrouille ton vote quand vous êtes alignés.
                    </p>
                  </div>

                  {/* Concertation panel visible strictly to wolves */}
                  <div className="rounded-xl bg-slate-950/80 border border-rose-500/35 p-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-rose-200">
                        {consensus?.aligned && consensus.targetName
                          ? `✅ Meute alignée sur ${consensus.targetName}`
                          : '⚖️ Concertation en cours entre loups'}
                      </span>
                    </div>

                    {proposals.length > 0 && (
                      <div className="space-y-1.5">
                        {proposals.map((prop) => (
                          <div
                            key={prop.wolfId}
                            className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px]"
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <PlayerAvatar
                                avatar={prop.wolfAvatar}
                                alt={prop.wolfName}
                                size="xs"
                              />
                              <span className="font-bold text-white truncate">
                                {prop.wolfName}
                              </span>
                              <span className="text-slate-500">→</span>
                              <span className="font-bold text-rose-300 truncate">
                                {prop.targetName ?? 'Réfléchit…'}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              {prop.signal && (
                                <span
                                  className={`px-1.5 py-0.5 rounded border text-[10px] font-bold ${
                                    WOLF_SIGNAL_META[prop.signal].chip
                                  }`}
                                >
                                  {WOLF_SIGNAL_META[prop.signal].label}
                                </span>
                              )}
                              {prop.locked && (
                                <span className="text-emerald-300 font-bold">🔒</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(Object.keys(WOLF_SIGNAL_META) as LgWolfSignal[]).map((sig) => (
                        <button
                          key={sig}
                          type="button"
                          onClick={() => {
                            setWolfSignal(sig);
                            if (selected1) {
                              onSend({
                                type: 'lg_wolf_propose',
                                targetId: selected1,
                                signal: sig,
                              });
                            }
                          }}
                          className={`px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                            wolfSignal === sig
                              ? WOLF_SIGNAL_META[sig].chip
                              : 'bg-slate-900 border-slate-800 text-slate-400'
                          }`}
                        >
                          {WOLF_SIGNAL_META[sig].label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {targetPool.map((p) => {
                      const proposalCount = proposals.filter(
                        (pr) => pr.targetId === p.id
                      ).length;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setSelected1(p.id);
                            onSend({
                              type: 'lg_wolf_propose',
                              targetId: p.id,
                              signal: wolfSignal,
                            });
                          }}
                          className={`min-h-[46px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 cursor-pointer ${
                            selected1 === p.id
                              ? 'bg-rose-500/25 border-rose-400 text-white'
                              : 'bg-slate-950 border-slate-800 text-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <PlayerAvatar avatar={p.avatar} alt={p.name} size="xs" />
                            <span className="truncate">{p.name}</span>
                          </div>
                          {proposalCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-rose-500/30 text-rose-200 text-[10px] font-mono shrink-0">
                              🐺{proposalCount}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    disabled={!selected1}
                    onClick={() =>
                      selected1 && onSend({ type: 'lg_night_action', targetId: selected1 })
                    }
                    className="w-full min-h-[48px] rounded-xl bg-rose-500 hover:bg-rose-400 disabled:bg-slate-800 disabled:text-slate-500 text-white font-display font-extrabold text-sm cursor-pointer"
                  >
                    🔒 Verrouiller cette proie
                  </button>
                </>
              );
            })() : (
              <>
                <div className="space-y-1">
                  <p className="text-xs font-mono font-bold text-indigo-300">
                    🌙 Phase nocturne · Ton choix secret
                  </p>
                  <h2 className="font-display text-lg font-extrabold text-white">
                    🧪 Sacoche du Pharmacien
                  </h2>
                  <p className="text-xs text-slate-300">
                    {priv?.lgWitchVictimName
                      ? `Cible des loups : ${priv.lgWitchVictimName}`
                      : 'Aucune attaque des loups cette nuit.'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {witchOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setWitchChoice(opt.id)}
                      className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center cursor-pointer ${
                        witchChoice === opt.id
                          ? 'bg-indigo-500/25 border-indigo-400 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-300'
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={!witchChoice}
                  onClick={() => {
                    if (!witchChoice) return;
                    if (witchChoice === 'save') {
                      onSend({ type: 'lg_witch_action', action: 'save' });
                    } else if (witchChoice === 'skip') {
                      onSend({ type: 'lg_witch_action', action: 'skip' });
                    } else if (witchChoice.startsWith('poison:')) {
                      onSend({
                        type: 'lg_witch_action',
                        action: 'poison',
                        poisonTargetId: witchChoice.slice('poison:'.length),
                      });
                    }
                  }}
                  className="w-full min-h-[48px] rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:bg-slate-800 disabled:text-slate-500 text-white font-display font-extrabold text-sm cursor-pointer"
                >
                  Valider mon choix
                </button>
              </>
            )}
          </div>
        );
      })()}

      {/* DAWN */}
      {lg.stage === 'DAWN' && (
        <div className="bg-slate-900 border border-amber-400/40 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
            <Sun className="w-4 h-4" />
            <span>Réveil du village (Nuit {lg.nightNumber})</span>
          </div>
          {lg.dawnEvents.length === 0 ? (
            <p className="text-sm text-emerald-300 font-semibold">
              Personne n’est mort cette nuit !
            </p>
          ) : (
            <div className="space-y-1.5 text-xs text-slate-200">
              {lg.dawnEvents.map((ev, i) => (
                <p key={i} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  {ev}
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      {/* DAY VOTE (SECRET BALLOT) */}
      {lg.stage === 'DAY_VOTE' && isAlive && (() => {
        const runoffIds = lg.dayVoteRunoffIds ?? null;
        const isRunoff = (lg.dayVoteRound ?? 1) >= 2 && Boolean(runoffIds?.length);
        const myVote = priv?.lgMyDayVoteTargetId ?? myPlayer?.dayVoteTargetId ?? null;
        const candidates =
          runoffIds && runoffIds.length > 0
            ? alivePlayers.filter((p) => runoffIds.includes(p.id) && p.id !== playerId)
            : alivePlayers.filter((p) => p.id !== playerId);

        return (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3.5">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-lg bg-amber-400/15 border border-amber-400/40 text-[11px] font-mono font-bold text-amber-300 inline-flex items-center gap-1.5">
                  <Vote className="w-3.5 h-3.5" />
                  <span>
                    {isRunoff ? '2e tour — Ballottage secret' : '1er tour — Bulletin secret'}
                  </span>
                </span>
                {myVote && (
                  <span className="text-[11px] font-bold text-emerald-300">
                    ✅ Bulletin déposé (modifiable)
                  </span>
                )}
              </div>
              <h2 className="font-display text-lg font-extrabold text-white">
                {isRunoff
                  ? 'Départage du 2e tour : qui éliminer ?'
                  : 'Vote secret du village : qui éliminer ?'}
              </h2>
              <p className="text-xs text-slate-300">
                Personne ne voit ton vote avant le dépouillement de l’animateur.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {candidates.map((p) => {
                const picked = myVote === p.id;
                const mark = suspicionMarks[p.id] ?? 'neutral';
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSend({ type: 'lg_day_vote', targetId: p.id })}
                    className={`min-h-[48px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 cursor-pointer ${
                      picked
                        ? 'bg-rose-500/25 border-rose-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-200 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <PlayerAvatar avatar={p.avatar} alt={p.name} size="xs" />
                      <span className="truncate">{p.name}</span>
                    </div>
                    {mark !== 'neutral' && (
                      <span className="text-[11px] shrink-0" title="Ta note secrète">
                        {mark === 'safe' ? '😇' : mark === 'sus' ? '🤔' : '🐺'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onSend({ type: 'lg_day_vote', targetId: 'skip' })}
              className={`w-full min-h-[42px] rounded-xl border text-xs font-bold cursor-pointer ${
                myVote === 'skip'
                  ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Passer / Vote blanc
            </button>
          </div>
        );
      })()}

      {/* DAY VOTE REVEAL */}
      {lg.stage === 'DAY_VOTE_REVEAL' && (
        <div className="bg-slate-900 border border-amber-400/45 rounded-2xl p-5 space-y-3.5">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-xs font-mono">
            <Scale className="w-4 h-4" />
            <span>Dépouillement officiel · Tour {lg.dayVoteRound ?? 1}</span>
          </div>
          <h2 className="font-display text-lg font-extrabold text-white">
            {lg.dayVoteResult ?? 'Résultat du vote'}
          </h2>
          {lg.dayVoteBreakdown && lg.dayVoteBreakdown.length > 0 && (
            <div className="space-y-1.5">
              {lg.dayVoteBreakdown.map((entry) => (
                <div
                  key={entry.voterId}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <PlayerAvatar avatar={entry.voterAvatar} alt={entry.voterName} size="xs" />
                    <span className="font-bold text-white truncate">{entry.voterName}</span>
                  </div>
                  <span
                    className={`font-bold truncate ${
                      entry.targetId === 'skip' ? 'text-slate-400' : 'text-rose-300'
                    }`}
                  >
                    → {entry.targetName}
                  </span>
                </div>
              ))}
            </div>
          )}
          <p className="text-[11px] text-slate-400 text-center">
            {lg.dayVoteSummary?.outcome === 'tie_runoff' && (lg.dayVoteRound ?? 1) < 2
              ? 'Égalité ! L’animateur peut lancer un 2e tour ou passer à la nuit…'
              : 'L’animateur applique la sentence sur l’écran central…'}
          </p>
        </div>
      )}

      {/* HUNTER SHOT */}
      {lg.stage === 'HUNTER_SHOT' && (
        <div className="bg-slate-900 border border-amber-400/60 rounded-2xl p-5 space-y-3">
          {lg.pendingHunterId === playerId ? (
            <>
              <h2 className="font-display text-xl font-extrabold text-amber-300">
                🔫 Dernier souffle : emporte un joueur !
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {alivePlayers.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelected1(p.id)}
                    className={`min-h-[46px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer ${
                      selected1 === p.id
                        ? 'bg-amber-400/25 border-amber-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-200'
                    }`}
                  >
                    <PlayerAvatar avatar={p.avatar} alt={p.name} size="xs" />
                    <span className="truncate">{p.name}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={!selected1}
                onClick={() =>
                  selected1 && onSend({ type: 'lg_hunter_shoot', targetId: selected1 })
                }
                className="w-full min-h-[48px] rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 text-slate-950 font-display font-extrabold text-sm cursor-pointer"
              >
                Tirer sur cette cible 🔫
              </button>
            </>
          ) : (
            <p className="text-center text-sm text-amber-200 font-semibold py-4">
              🔫 Le Garde-Chasse vise sa dernière cible…
            </p>
          )}
        </div>
      )}

      {/* PODIUM */}
      {lg.stage === 'PODIUM' && (
        <div className="bg-slate-900 border border-rose-400/50 rounded-2xl p-5 space-y-3">
          <h2 className="font-display text-xl font-extrabold text-white text-center">
            {lg.winnerSide === 'village'
              ? '🍺 Victoire du Village !'
              : lg.winnerSide === 'loups'
                ? '🐺 Victoire des Baraki-Garous !'
                : lg.winnerSide === 'amoureux'
                  ? '💘 Victoire des Amoureux !'
                  : '💀 Égalité'}
          </h2>
          {lg.winReason && (
            <p className="text-xs text-slate-300 text-center">{lg.winReason}</p>
          )}
          <div className="space-y-1.5">
            {lg.players.map((p) => {
              const meta = p.revealedRole ? LOUP_GAROU_ROLES_META[p.revealedRole] : null;
              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950/70 border border-slate-800 text-xs"
                >
                  <span className="font-bold text-white">
                    {p.name} {!p.alive ? '💀' : ''}
                  </span>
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

function QuiSuisJePlayerStage({
  roomState,
  playerId,
  qs,
  onSend,
}: {
  roomState: RoomPublicState;
  playerId: string;
  qs: QuiSuisJePublicState;
  onSend: (msg: ClientMessage) => void;
}) {
  const priv = roomState.partyPrivate;
  const others = priv?.quiSuisJeOthers ?? [];
  const myFoundWords = priv?.quiSuisJeMyFoundWords ?? [];
  const me = qs.players.find((p) => p.id === playerId);
  const activePlayer = qs.activePlayerId
    ? qs.players.find((p) => p.id === qs.activePlayerId) ?? null
    : null;
  const isMyTurn = qs.activePlayerId === playerId;
  const myReveal = qs.podiumReveals?.find((r) => r.playerId === playerId) ?? null;

  return (
    <div className="flex-1 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 bg-slate-900/90 border border-violet-500/35 rounded-2xl px-4 py-3">
        <span className="text-xs font-mono font-bold text-violet-300">
          🎭 Qui Suis-Je ? · Manche {qs.roundNumber}
        </span>
        <span className="font-mono text-sm font-extrabold text-amber-300 tabular-nums">
          {me?.score ?? 0} / {qs.targetScore} pts
        </span>
      </div>

      {qs.stage === 'PLAYING' && (
        <>
          {/* Forehead mystery card — own character is NEVER shown here */}
          <div
            className={`rounded-2xl p-4 border space-y-3 ${
              isMyTurn
                ? 'bg-violet-950/60 border-violet-400 ring-2 ring-violet-400/40'
                : 'bg-slate-900 border-slate-800'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-violet-500/20 border border-violet-400/40 text-violet-200 flex items-center justify-center shrink-0">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-mono font-bold text-violet-300">
                  Sur ton front · Secret pour toi seul
                </p>
                <p className="font-display text-lg font-extrabold text-white">
                  {isMyTurn
                    ? 'À TOI de poser une question Oui/Non !'
                    : `Tour de ${activePlayer?.name ?? '…'}`}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300">
              {isMyTurn
                ? 'Pose une question à la table (« Suis-je vivant ? », « Suis-je belge ? »). Si tu devines juste, l’animateur valide ton +1 pt et tu reçois un nouveau perso !'
                : 'Réponds Oui ou Non à la question posée en consultant les personnages des autres ci-dessous.'}
            </p>

            {isMyTurn && (
              <button
                type="button"
                onClick={() => onSend({ type: 'qs_next_turn' })}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-400 text-white font-display font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>J’ai posé ma question · Tour suivant</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* All other players' characters visible on phone */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-extrabold text-white">
                Sur le front des autres joueurs
              </h2>
              <span className="text-[11px] font-mono text-slate-400">
                {others.length} visible{others.length > 1 ? 's' : ''}
              </span>
            </div>

            {others.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">
                En attente des autres personnages…
              </p>
            ) : (
              <div className="space-y-2.5">
                {others.map((other) => {
                  const isTurn = other.playerId === qs.activePlayerId;
                  return (
                    <div
                      key={other.playerId}
                      className={`rounded-2xl p-3.5 border space-y-1.5 ${
                        isTurn
                          ? 'bg-violet-950/35 border-violet-400/70'
                          : 'bg-slate-950/80 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <PlayerAvatar
                            avatar={other.playerAvatar}
                            alt={other.playerName}
                            size="xs"
                          />
                          <span className="text-xs font-bold text-slate-200 truncate">
                            {other.playerName}
                          </span>
                          {isTurn && (
                            <span className="px-1.5 py-0.5 rounded bg-violet-500/25 text-[10px] font-bold text-violet-200 shrink-0">
                              Pose sa question
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-xs font-bold text-violet-300 tabular-nums shrink-0">
                          {other.score} pts
                        </span>
                      </div>
                      <p className="font-display text-lg font-extrabold text-amber-300 leading-snug">
                        {other.character}
                      </p>
                      <p className="text-[11px] text-slate-400">{other.category}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {myFoundWords.length > 0 && (
            <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-4 space-y-2">
              <p className="text-xs font-mono font-bold text-emerald-300">
                Mes personnages déjà trouvés ({myFoundWords.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {myFoundWords.map((word, idx) => (
                  <span
                    key={`${word}-${idx}`}
                    className="px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-500/35 text-xs font-semibold text-emerald-200"
                  >
                    ✅ {word}
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {qs.stage === 'PODIUM' && (
        <div className="bg-slate-900 border border-violet-400/50 rounded-2xl p-5 space-y-4">
          <div className="text-center space-y-1">
            <p className="text-xs font-mono font-bold text-violet-300">
              Révélation finale
            </p>
            <h2 className="font-display text-xl font-extrabold text-white">
              {qs.winnerIds.includes(playerId)
                ? '👑 Tu as gagné la partie !'
                : 'Fin de partie !'}
            </h2>
          </div>

          {myReveal && (
            <div className="p-4 rounded-2xl bg-violet-950/50 border border-violet-400/60 text-center space-y-1">
              <p className="text-xs text-slate-300">Ton dernier personnage était :</p>
              <p className="font-display text-xl font-extrabold text-amber-300">
                {myReveal.character}
              </p>
              {myReveal.category && (
                <p className="text-[11px] text-slate-400">{myReveal.category}</p>
              )}
            </div>
          )}

          {qs.podiumReveals && qs.podiumReveals.length > 0 && (
            <div className="space-y-2">
              {[...qs.podiumReveals]
                .sort((a, b) => b.score - a.score)
                .map((entry) => (
                  <div
                    key={entry.playerId}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate">
                        {entry.playerName}{' '}
                        <span className="text-amber-300">({entry.character})</span>
                      </p>
                    </div>
                    <span className="font-mono font-extrabold text-violet-300 tabular-nums shrink-0">
                      {entry.score} pts
                    </span>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function PartyPlayerStage({
  roomState,
  playerId,
  onSend,
}: PartyPlayerStageProps) {
  const party = roomState.partyState;
  if (!party) {
    return (
      <div className="flex-1 flex items-center justify-center text-slate-300 text-sm">
        <Sparkles className="w-4 h-4 text-amber-400 mr-2" />
        <span>Synchronisation du jeu en cours…</span>
      </div>
    );
  }

  if (party.game === 'mouton') {
    return (
      <MoutonPlayerStage
        roomState={roomState}
        playerId={playerId}
        m={party.mouton}
        onSend={onSend}
      />
    );
  }
  if (party.game === 'codenames') {
    return (
      <CodenamesPlayerStage
        roomState={roomState}
        playerId={playerId}
        cn={party.codenames}
        onSend={onSend}
      />
    );
  }
  if (party.game === 'qui_suis_je') {
    return (
      <QuiSuisJePlayerStage
        roomState={roomState}
        playerId={playerId}
        qs={party.quiSuisJe}
        onSend={onSend}
      />
    );
  }
  return (
    <LoupGarouPlayerStage
      roomState={roomState}
      playerId={playerId}
      lg={party.loupGarou}
      onSend={onSend}
    />
  );
}
