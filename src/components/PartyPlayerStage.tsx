import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock,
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
import {
  IMPOSTEUR_ROLES_META,
  LOUP_GAROU_ROLES_META,
  QS_CATEGORY_GROUPS,
} from '../../shared/partyData';
import type {
  ClientMessage,
  CodenamesCardColor,
  CodenamesPublicState,
  ImposteurPublicState,
  LgWolfSignal,
  LoupGarouPublicState,
  LoupGarouRoleId,
  MoutonPublicState,
  QuiSuisJePublicState,
  RoomPublicState,
} from '../../shared/types';
import { CodeBarakGuideModal, type CbGuideTab } from './CodeBarakGuideModal';
import { LoupGarouGuideModal, type LgGuideTab } from './LoupGarouGuideModal';
import { NewPartyPlayerStage } from './NewPartyPlayerStages';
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
  const [cbGuideOpen, setCbGuideOpen] = useState(false);
  const [cbGuideTab, setCbGuideTab] = useState<CbGuideTab>('walkthrough');

  const me = roomState.players.find((p) => p.id === playerId);
  const myTeam = me?.partyTeam ?? 'red';
  const isSpymaster = me?.partyRole === 'spymaster';
  const myTeamHasSpymaster = roomState.players.some(
    (p) => p.partyTeam === myTeam && p.partyRole === 'spymaster'
  );
  const allowZeroClue = roomState.settings.partyConfig?.codenamesAllowZeroClue !== false;
  const clueCountOptions = allowZeroClue
    ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
    : [1, 2, 3, 4, 5, 6, 7, 8, 9];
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
            <div className="space-y-2">
              <p className="text-sm font-bold text-white">
                {isMyTeamsTurn
                  ? isSpymaster
                    ? 'À toi d’envoyer un indice en 1 mot !'
                    : myTeamHasSpymaster
                      ? 'Ton Maître-Espion réfléchit à un indice…'
                      : 'Aucun Maître-Espion dans ton équipe !'
                  : `Tour de l’équipe ${cn.turnTeam === 'red' ? 'Rouge' : 'Bleue'} (indice en cours)`}
              </p>
              {!myTeamHasSpymaster && !isSpymaster && (
                <button
                  type="button"
                  onClick={() => onSend({ type: 'codenames_toggle_spymaster' })}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer"
                >
                  🕶️ Devenir Maître-Espion de mon équipe
                </button>
              )}
            </div>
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
              {clueCountOptions.map((n) => (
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
      {isSpymaster && spyColors && spyColors.length === 25 ? (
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
      ) : isSpymaster && cn.stage !== 'PODIUM' ? (
        <div className="px-4 py-2.5 rounded-xl bg-slate-900 border border-amber-400/40 text-xs font-semibold text-amber-200 flex items-center gap-2">
          <Clock className="w-4 h-4 shrink-0" />
          <span>Synchronisation de ta clé secrète de Maître-Espion en cours…</span>
        </div>
      ) : null}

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

      <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            setCbGuideTab('roles');
            setCbGuideOpen(true);
          }}
          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-amber-300" />
          <span>Rôles &amp; Cartes</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setCbGuideTab('walkthrough');
            setCbGuideOpen(true);
          }}
          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-sky-200 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <HelpCircle className="w-3.5 h-3.5 text-sky-300" />
          <span>Partie explicative</span>
        </button>
      </div>

      <CodeBarakGuideModal
        open={cbGuideOpen}
        onClose={() => setCbGuideOpen(false)}
        initialTab={cbGuideTab}
      />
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
  const [lgGuideOpen, setLgGuideOpen] = useState(false);
  const [lgGuideTab, setLgGuideTab] = useState<LgGuideTab>('roles');
  const [wolfPanelOpen, setWolfPanelOpen] = useState(false);
  const [selected1, setSelected1] = useState<string | null>(null);
  const [selected2, setSelected2] = useState<string | null>(null);
  const [witchChoice, setWitchChoice] = useState<string | null>(null);
  const [wolfSignal, setWolfSignal] = useState<LgWolfSignal>('target');
  const [wolfNote, setWolfNote] = useState('');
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

  const isWolfyNight = lg.stage === 'NIGHT_WOLFY';

  const isNightStage =
    isWolfyNight ||
    lg.stage === 'NIGHT_CUPIDON' ||
    lg.stage === 'NIGHT_SALVATEUR' ||
    lg.stage === 'NIGHT_VOYANTE' ||
    lg.stage === 'NIGHT_LOUPS' ||
    lg.stage === 'NIGHT_SORCIERE' ||
    lg.stage === 'NIGHT_CORBEAU';

  const ritualWaiting = Boolean(lg.ritual && lg.ritual.beat !== 'ROLE_ACTIVE');

  const isActingRole = isWolfyNight
    ? myRole === 'salvateur' ||
      myRole === 'voyante' ||
      myRole === 'loup' ||
      myRole === 'sorciere' ||
      myRole === 'corbeau' ||
      (myRole === 'cupidon' && lg.nightNumber === 1)
    : (lg.stage === 'NIGHT_CUPIDON' && myRole === 'cupidon') ||
      (lg.stage === 'NIGHT_SALVATEUR' && myRole === 'salvateur') ||
      (lg.stage === 'NIGHT_VOYANTE' && myRole === 'voyante') ||
      (lg.stage === 'NIGHT_LOUPS' && myRole === 'loup') ||
      (lg.stage === 'NIGHT_SORCIERE' && myRole === 'sorciere') ||
      (lg.stage === 'NIGHT_CORBEAU' && myRole === 'corbeau');

  const activeNightRoleView: LoupGarouRoleId | null = isWolfyNight
    ? myRole
    : lg.stage === 'NIGHT_CUPIDON'
      ? 'cupidon'
      : lg.stage === 'NIGHT_SALVATEUR'
        ? 'salvateur'
        : lg.stage === 'NIGHT_VOYANTE'
          ? 'voyante'
          : lg.stage === 'NIGHT_LOUPS'
            ? 'loup'
            : lg.stage === 'NIGHT_CORBEAU'
              ? 'corbeau'
              : 'sorciere';

  useEffect(() => {
    setSelected1(null);
    setSelected2(null);
    setWitchChoice(null);
    setWolfSignal('target');
    setWolfNote('');
    setWolfPanelOpen(Boolean(lg.ritual && lg.ritual.beat === 'ROLE_ACTIVE'));
  }, [lg.stage, lg.nightNumber, lg.ritual?.beat]);

  return (
    <div className="flex-1 flex flex-col gap-4">
      {/* Press-to-peek / Toggle Privacy Shield */}
      <div className="bg-slate-900 border border-indigo-500/35 rounded-2xl p-4 space-y-3">
        <button
          type="button"
          onClick={() => setRevealRole((v) => !v)}
          className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 hover:border-indigo-400/60 flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-indigo-400 shrink-0" />
            <div>
              <p className="text-xs font-bold text-white">
                {revealRole && roleMeta
                  ? `${roleMeta.emoji} ${roleMeta.name}`
                  : 'Mon rôle secret (toucher pour afficher)'}
              </p>
              <p className="text-[11px] text-slate-400">
                {revealRole ? 'Touche pour masquer' : 'Voile activé anti-curieux'}
              </p>
            </div>
          </div>
          {revealRole ? (
            <EyeOff className="w-4 h-4 text-slate-400 shrink-0" />
          ) : (
            <Eye className="w-4 h-4 text-indigo-400 shrink-0" />
          )}
        </button>

        {revealRole && roleMeta && (
          <div className={`p-3.5 rounded-xl border text-xs space-y-2 ${roleMeta.accentClass}`}>
            <p className="font-bold text-sm text-white">
              {roleMeta.emoji} {roleMeta.name} ({roleMeta.classicName})
            </p>
            <p className="text-[11px] font-semibold text-amber-200/90">
              {roleMeta.campLabel} · {roleMeta.whenActive}
            </p>
            <p className="text-slate-200 leading-relaxed">{roleMeta.description}</p>
            <div className="rounded-lg bg-slate-950/65 border border-white/10 p-2.5 space-y-1">
              <p className="text-slate-100 leading-relaxed">
                <strong className="text-emerald-300">Sur ton téléphone :</strong> {roleMeta.phoneAction}
              </p>
              <p className="text-slate-300 leading-relaxed">
                <strong className="text-sky-300">Astuce :</strong> {roleMeta.winTip}
              </p>
            </div>
            {myRole === 'ancien' && (
              <p className="font-bold text-orange-200">
                👴 Protection passive : tu résistes à la 1re attaque nocturne des loups !
              </p>
            )}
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
              <p className="font-bold text-violet-200">
                {myRole === 'petite_fille' ||
                priv.lgPeekInfo.startsWith('🔮') ||
                priv.lgPeekInfo.startsWith('🛡️')
                  ? priv.lgPeekInfo
                  : `🔮 ${priv.lgPeekInfo}`}
              </p>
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

      {/* UNIFIED NIGHT SCREEN (IDENTICAL DARK SLATE/INDIGO SHELL ACROSS ALL ROLES) */}
      {isNightStage && isAlive && (() => {
        if (ritualWaiting && lg.ritual) {
          const eyesOpenReadBeat =
            lg.ritual.beat === 'PREP_CLOSE' || lg.ritual.beat === 'INTERMISSION_REOPEN';
          return (
            <div
              className={`rounded-2xl p-6 text-center space-y-3 border ${
                eyesOpenReadBeat
                  ? 'bg-slate-900 border-amber-400/60'
                  : 'bg-slate-950 border-indigo-500/40'
              }`}
            >
              {eyesOpenReadBeat ? (
                <Eye className="w-10 h-10 text-amber-300 mx-auto" />
              ) : (
                <Moon className="w-10 h-10 text-indigo-300 mx-auto" />
              )}
              <p
                className={`text-xs font-mono font-bold ${
                  eyesOpenReadBeat ? 'text-amber-300' : 'text-indigo-300'
                }`}
              >
                {eyesOpenReadBeat
                  ? '👀 Yeux ouverts · Lis le rôle qui agira au 2e Bip'
                  : '🙈 Rituel nocturne · Écoute l’écran principal'}
              </p>
              <h2 className="font-display text-xl font-extrabold text-white">
                {eyesOpenReadBeat
                  ? lg.ritual.announcementTitle
                  : 'Garde les yeux fermés jusqu’au bip !'}
              </h2>
              <p className="text-xs text-slate-200 leading-relaxed">
                {lg.ritual.announcementBody}
              </p>
              <p className="text-[11px] italic text-amber-200/80">
                « {lg.ritual.ouftiStoryLine} »
              </p>
            </div>
          );
        }

        const targetPool = alivePlayers.filter((p) => p.id !== playerId);

        const witchVictimDisplay = priv?.lgWitchVictimIsSelf
          ? 'Toi-même'
          : priv?.lgWitchVictimName;

        const witchOptions: Array<{ id: string; label: string }> = [];
        if (isWolfyNight) {
          if (lg.witchHealAvailable) {
            for (const p of alivePlayers) {
              witchOptions.push({
                id: `save:${p.id}`,
                label: `🧪 Protéger ${p.name}${p.id === playerId ? ' (toi)' : ''}`,
              });
            }
          }
        } else if (lg.witchHealAvailable && witchVictimDisplay) {
          witchOptions.push({
            id: 'save',
            label: `Sauver ${witchVictimDisplay}`,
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
              <div className="space-y-4">
                <div className="text-center py-4 space-y-2.5">
                  <div className="w-11 h-11 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 text-indigo-300 flex items-center justify-center mx-auto">
                    <Check className="w-6 h-6" />
                  </div>
                  <p className="font-display text-lg font-extrabold text-white">
                    Validation enregistrée
                  </p>
                  <p className="text-xs text-slate-300">
                    {lg.ritual
                      ? 'Referme les yeux si le rituel est actif : le prochain bip arrive !'
                      : 'En attente que toute la table valide cette nuit…'}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Ton volet « Mon rôle secret » en haut reste consultable à tout moment.
                  </p>
                </div>

                {(lg.stage === 'NIGHT_LOUPS' || isWolfyNight) &&
                  myRole === 'loup' &&
                  (priv?.lgWolfProposals?.length ?? 0) > 1 && (
                  <div className="space-y-2 border-t border-slate-800 pt-3">
                    <button
                      type="button"
                      onClick={() => setWolfPanelOpen((v) => !v)}
                      className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-950 border border-indigo-400/35 flex items-center justify-between gap-2 text-xs font-bold text-indigo-200 cursor-pointer"
                    >
                      <span>
                        {wolfPanelOpen
                          ? 'Masquer la concertation de la meute'
                          : '🐺 Suivre ou ajuster la concertation'}
                      </span>
                      {wolfPanelOpen ? (
                        <EyeOff className="w-4 h-4 shrink-0" />
                      ) : (
                        <Eye className="w-4 h-4 shrink-0" />
                      )}
                    </button>

                    {wolfPanelOpen && (
                      <div className="rounded-xl bg-slate-950/80 border border-indigo-400/35 p-3 space-y-2">
                        <p className="text-xs font-bold text-indigo-200">
                          {priv?.lgWolfConsensus?.aligned && priv.lgWolfConsensus.targetName
                            ? `✅ Meute alignée sur ${priv.lgWolfConsensus.targetName}`
                            : '⚖️ Meute en cours d’accord…'}
                        </p>
                        {(priv?.lgWolfProposals ?? []).map((prop) => (
                          <div
                            key={prop.wolfId}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] flex items-center justify-between gap-2"
                          >
                            <span className="font-bold text-white truncate">
                              {prop.wolfName} →{' '}
                              <span className="text-amber-300">
                                {prop.targetName ?? 'Réfléchit…'}
                              </span>
                            </span>
                            <div className="flex items-center gap-1 shrink-0">
                              {prop.targetId && prop.wolfId !== playerId && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const nextTarget = prop.targetId;
                                    if (!nextTarget) return;
                                    setSelected1(nextTarget);
                                    onSend({
                                      type: 'lg_wolf_propose',
                                      targetId: nextTarget,
                                      signal: 'ok',
                                    });
                                    onSend({
                                      type: 'lg_night_action',
                                      targetId: nextTarget,
                                    });
                                  }}
                                  className="px-2 py-0.5 rounded bg-indigo-500/25 hover:bg-indigo-500/40 text-indigo-200 font-bold cursor-pointer"
                                >
                                  Rallier
                                </button>
                              )}
                              {prop.locked && <span className="text-emerald-300">🔒</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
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
            ) : isWolfyNight && !wolfPanelOpen && activeNightRoleView !== 'loup' ? (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <p className="text-xs font-mono font-bold text-indigo-300 flex items-center gap-1.5">
                      <NotebookPen className="w-3.5 h-3.5" />
                      <span>🌙 Phase nocturne · Carnet &amp; validation</span>
                    </p>
                    <h2 className="font-display text-lg font-extrabold text-white">
                      Note tes soupçons (100 % privé)
                    </h2>
                    <p className="text-xs text-slate-300">
                      Écran identique pour toute la table : ouvre ton pouvoir secret ci-dessous quand personne ne regarde !
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setWolfPanelOpen(true)}
                    className="shrink-0 min-h-[38px] px-2.5 py-1.5 rounded-xl bg-slate-950 border border-indigo-400/45 text-[11px] font-bold text-indigo-200 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Action</span>
                  </button>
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
                  onClick={() => setWolfPanelOpen(true)}
                  className="w-full min-h-[48px] rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-display font-extrabold text-sm cursor-pointer"
                >
                  Ouvrir mon action secrète 🌙
                </button>
              </>
            ) : activeNightRoleView === 'cupidon' ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div className="space-y-1">
                    <p className="text-xs font-mono font-bold text-indigo-300">
                      🌙 Phase nocturne · Ton choix secret
                    </p>
                    <h2 className="font-display text-lg font-extrabold text-white">
                      💘 Choisir 2 Amoureux
                    </h2>
                  </div>
                  {isWolfyNight && (
                    <button
                      type="button"
                      onClick={() => setWolfPanelOpen(false)}
                      className="shrink-0 min-h-[36px] px-2.5 py-1 rounded-xl bg-slate-950 border border-slate-700 text-[11px] font-bold text-slate-300 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Masquer</span>
                    </button>
                  )}
                </div>
                <p className="text-xs text-slate-300">
                  Sélectionne 2 joueurs à unir puis confirme en bas.
                </p>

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
            ) : activeNightRoleView === 'salvateur' ? (() => {
              const blockedPrefix = '🛡️ Dernier protégé (bloqué cette nuit) : ';
              const blockedTargetName =
                priv?.lgPeekInfo?.startsWith(blockedPrefix)
                  ? priv.lgPeekInfo.slice(blockedPrefix.length).trim()
                  : null;
              return (
              <>
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-mono font-bold text-indigo-300">
                      🌙 Phase nocturne · Ton choix secret
                    </p>
                    {isWolfyNight && (
                      <button
                        type="button"
                        onClick={() => setWolfPanelOpen(false)}
                        className="shrink-0 min-h-[34px] px-2.5 py-1 rounded-xl bg-slate-950 border border-slate-700 text-[11px] font-bold text-slate-300 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Masquer</span>
                      </button>
                    )}
                  </div>
                  <h2 className="font-display text-lg font-extrabold text-white">
                    🛡️ Le Videur du Carré protège 1 joueur
                  </h2>
                  <p className="text-xs text-slate-300">
                    Choisis un joueur à protéger des loups cette nuit (jamais le même 2 nuits de suite).
                  </p>
                  {blockedTargetName && (
                    <p className="px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/40 text-[11px] font-bold text-amber-200">
                      ⚠️ Bloqué cette nuit (déjà protégé la nuit dernière) : {blockedTargetName}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {alivePlayers.map((p) => {
                    const isBlocked = Boolean(blockedTargetName && p.name === blockedTargetName);
                    return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={isBlocked}
                      onClick={() => setSelected1(p.id)}
                      className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                        isBlocked
                          ? 'bg-slate-950/40 border-slate-800/60 text-slate-500 cursor-not-allowed line-through'
                          : selected1 === p.id
                            ? 'bg-indigo-500/25 border-indigo-400 text-white cursor-pointer'
                            : 'bg-slate-950 border-slate-800 text-slate-300 cursor-pointer'
                      }`}
                    >
                      <PlayerAvatar avatar={p.avatar} alt={p.name} size="xs" />
                      <span className="truncate">
                        {p.name} {p.id === playerId ? '(toi)' : ''} {isBlocked ? '· bloqué' : ''}
                      </span>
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
                  className="w-full min-h-[48px] rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:bg-slate-800 disabled:text-slate-500 text-white font-display font-extrabold text-sm cursor-pointer"
                >
                  Protéger ce joueur 🛡️
                </button>
              </>
              );
            })() : activeNightRoleView === 'voyante' ? (() => {
              const revealedVision = priv?.lgPeekInfo?.startsWith('🔮') ? priv.lgPeekInfo : null;
              return revealedVision ? (
                <div className="space-y-4 text-center py-2">
                  <p className="text-xs font-mono font-bold text-violet-300">
                    🔮 Révélation de Madame Irma
                  </p>
                  <div className="p-4 rounded-2xl bg-violet-950/60 border border-violet-400/60 text-white font-display text-lg font-extrabold">
                    {revealedVision}
                  </div>
                  <p className="text-xs text-slate-300">
                    Mémorise cette information puis confirme pour passer au rôle suivant.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onSend({ type: 'lg_night_action', targetId: 'confirm_peek' })
                    }
                    className="w-full min-h-[48px] rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-display font-extrabold text-sm cursor-pointer"
                  >
                    ✅ J’ai vu — Masquer mon action
                  </button>
                </div>
              ) : (
              <>
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-mono font-bold text-indigo-300">
                      🌙 Phase nocturne · Ton choix secret
                    </p>
                    {isWolfyNight && (
                      <button
                        type="button"
                        onClick={() => setWolfPanelOpen(false)}
                        className="shrink-0 min-h-[34px] px-2.5 py-1 rounded-xl bg-slate-950 border border-slate-700 text-[11px] font-bold text-slate-300 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Masquer</span>
                      </button>
                    )}
                  </div>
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
                    selected1 &&
                    onSend({
                      type: 'lg_night_action',
                      targetId: selected1,
                      target2Id: 'peek',
                    })
                  }
                  className="w-full min-h-[48px] rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:bg-slate-800 disabled:text-slate-500 text-white font-display font-extrabold text-sm cursor-pointer"
                >
                  🔮 Révéler son vrai rôle
                </button>
              </>
              );
            })() : activeNightRoleView === 'loup' ? (() => {
              const proposals = priv?.lgWolfProposals ?? [];
              const consensus = priv?.lgWolfConsensus ?? null;
              const quickWhisperPresets = ['Discret', 'Trop grillé', 'Voyante ?', 'On change'];
              const lockTargetId = selected1 ?? consensus?.targetId ?? null;
              const lockTargetName = lockTargetId
                ? targetPool.find((x) => x.id === lockTargetId)?.name ??
                  alivePlayers.find((x) => x.id === lockTargetId)?.name ??
                  null
                : null;

              const sendWolfProposal = (
                nextTargetId: string | null,
                nextSignal: LgWolfSignal,
                nextNote?: string
              ) => {
                onSend({
                  type: 'lg_wolf_propose',
                  targetId: nextTargetId,
                  signal: nextSignal,
                  note: nextNote !== undefined ? nextNote.trim() || undefined : wolfNote.trim() || undefined,
                });
              };

              return (
                <>
                  {!wolfPanelOpen ? (
                    <>
                      {/* Identical decoy suspicion grid while veiled so bystanders cannot spot a wolf screen */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <p className="text-xs font-mono font-bold text-indigo-300 flex items-center gap-1.5">
                            <NotebookPen className="w-3.5 h-3.5" />
                            <span>🌙 Phase nocturne · Carnet &amp; validation</span>
                          </p>
                          <h2 className="font-display text-lg font-extrabold text-white">
                            Note tes soupçons (100 % privé)
                          </h2>
                          <p className="text-xs text-slate-300">
                            Touche un joueur pour noter ton intuition en local, ou ouvre ton choix secret ci-dessous.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setWolfPanelOpen(true)}
                          title="Ouvrir la concertation secrète"
                          className="shrink-0 min-h-[38px] px-2.5 py-1.5 rounded-xl bg-slate-950 border border-indigo-400/45 text-[11px] font-bold text-indigo-200 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Choix</span>
                        </button>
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
                        onClick={() => setWolfPanelOpen(true)}
                        className="w-full min-h-[48px] rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-display font-extrabold text-sm cursor-pointer"
                      >
                        Ouvrir ma concertation / choix secret 🌙
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <p className="text-xs font-mono font-bold text-indigo-300">
                            🌙 Phase nocturne · Concertation chuchotée
                          </p>
                          <h2 className="font-display text-lg font-extrabold text-white">
                            🐺 Accorder la proie en silence
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => setWolfPanelOpen(false)}
                          className="shrink-0 min-h-[38px] px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-[11px] font-bold text-slate-300 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Masquer</span>
                        </button>
                      </div>

                      {/* Concertation panel visible strictly to wolves */}
                      <div className="rounded-xl bg-slate-950/80 border border-indigo-400/35 p-3 space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-indigo-200">
                            {consensus?.aligned && consensus.targetName
                              ? `✅ Meute alignée sur ${consensus.targetName}`
                              : consensus?.targetName
                                ? `⚖️ Tendance actuelle : ${consensus.targetName}`
                                : '⚖️ Concertation en cours entre loups'}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            {proposals.filter((pr) => pr.locked).length}/{Math.max(1, proposals.length)} 🔒
                          </span>
                        </div>

                        {proposals.length > 0 && (
                          <div className="space-y-1.5">
                            {proposals.map((prop) => {
                              const canAlign = Boolean(prop.targetId && prop.wolfId !== playerId);
                              return (
                                <button
                                  key={prop.wolfId}
                                  type="button"
                                  disabled={!canAlign}
                                  onClick={() => {
                                    if (!prop.targetId || prop.wolfId === playerId) return;
                                    setSelected1(prop.targetId);
                                    setWolfSignal('ok');
                                    sendWolfProposal(prop.targetId, 'ok');
                                  }}
                                  className={`w-full text-left px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] space-y-1 ${
                                    canAlign ? 'hover:border-indigo-400/60 cursor-pointer' : 'cursor-default'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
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
                                      <span className="font-bold text-amber-300 truncate">
                                        {prop.targetName ?? 'Réfléchit…'}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-1 shrink-0">
                                      {canAlign && (
                                        <span className="text-[10px] text-indigo-300 font-bold">
                                          Rallier
                                        </span>
                                      )}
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
                                  {prop.note && (
                                    <p className="text-[11px] italic text-slate-300 pl-6">
                                      « {prop.note} »
                                    </p>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {(Object.keys(WOLF_SIGNAL_META) as LgWolfSignal[]).map((sig) => (
                            <button
                              key={sig}
                              type="button"
                              onClick={() => {
                                setWolfSignal(sig);
                                sendWolfProposal(selected1, sig);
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

                        <div className="flex flex-wrap gap-1">
                          {quickWhisperPresets.map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => {
                                setWolfNote(preset);
                                sendWolfProposal(selected1, wolfSignal, preset);
                              }}
                              className="px-2 py-0.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10px] font-semibold text-slate-300 cursor-pointer"
                            >
                              {preset}
                            </button>
                          ))}
                        </div>

                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            maxLength={40}
                            value={wolfNote}
                            onChange={(e) => setWolfNote(e.target.value)}
                            placeholder="Chuchote une note (40 car. max)…"
                            className="flex-1 h-9 px-2.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => sendWolfProposal(selected1, wolfSignal)}
                            className="px-3 h-9 rounded-lg bg-indigo-500/25 hover:bg-indigo-500/35 border border-indigo-400/50 text-xs font-bold text-indigo-200 cursor-pointer"
                          >
                            Dire
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {targetPool.map((p) => {
                          const proposalCount = proposals.filter(
                            (pr) => pr.targetId === p.id
                          ).length;
                          const mark = suspicionMarks[p.id] ?? 'neutral';
                          const isSelected = selected1 === p.id;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => {
                                setSelected1(p.id);
                                sendWolfProposal(p.id, wolfSignal);
                              }}
                              className={`min-h-[46px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 cursor-pointer ${
                                isSelected
                                  ? 'bg-indigo-500/25 border-indigo-400 text-white'
                                  : 'bg-slate-950 border-slate-800 text-slate-300'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                <PlayerAvatar avatar={p.avatar} alt={p.name} size="xs" />
                                <span className="truncate">{p.name}</span>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                {mark !== 'neutral' && (
                                  <span className="text-[11px]" title="Ta note">
                                    {mark === 'safe' ? '😇' : mark === 'sus' ? '🤔' : '🐺'}
                                  </span>
                                )}
                                {proposalCount > 0 && (
                                  <span className="px-1.5 py-0.5 rounded bg-indigo-500/30 text-indigo-200 text-[10px] font-mono">
                                    🐺{proposalCount}
                                  </span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        disabled={!lockTargetId}
                        onClick={() => {
                          if (!lockTargetId) return;
                          if (wolfNote.trim()) {
                            sendWolfProposal(lockTargetId, wolfSignal);
                          }
                          onSend({ type: 'lg_night_action', targetId: lockTargetId });
                        }}
                        className="w-full min-h-[48px] rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:bg-slate-800 disabled:text-slate-500 text-white font-display font-extrabold text-sm cursor-pointer"
                      >
                        {!selected1 && consensus?.targetId && lockTargetName
                          ? `🔒 Suivre la meute (${lockTargetName})`
                          : lockTargetName
                            ? `🔒 Verrouiller cette proie (${lockTargetName})`
                            : '🔒 Choisis une proie ci-dessus'}
                      </button>
                    </>
                  )}
                </>
              );
            })() : activeNightRoleView === 'corbeau' ? (
              <>
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-mono font-bold text-indigo-300">
                      🌙 Phase nocturne · Ton choix secret
                    </p>
                    {isWolfyNight && (
                      <button
                        type="button"
                        onClick={() => setWolfPanelOpen(false)}
                        className="shrink-0 min-h-[34px] px-2.5 py-1 rounded-xl bg-slate-950 border border-slate-700 text-[11px] font-bold text-slate-300 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Masquer</span>
                      </button>
                    )}
                  </div>
                  <h2 className="font-display text-lg font-extrabold text-white">
                    🐦‍⬛ Le Corbeau de Wallonie désigne un suspect
                  </h2>
                  <p className="text-xs text-slate-300">
                    Le joueur ciblé démarrera le vote du jour avec +2 voix contre lui !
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

                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    disabled={!selected1}
                    onClick={() =>
                      selected1 && onSend({ type: 'lg_night_action', targetId: selected1 })
                    }
                    className="flex-1 min-h-[48px] rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:bg-slate-800 disabled:text-slate-500 text-white font-display font-extrabold text-sm cursor-pointer"
                  >
                    Coller +2 voix de suspicion 🐦‍⬛
                  </button>
                  <button
                    type="button"
                    onClick={() => onSend({ type: 'lg_night_action', targetId: 'skip' })}
                    className="min-h-[48px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold text-xs cursor-pointer"
                  >
                    Ne marquer personne
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-mono font-bold text-indigo-300">
                      🌙 Phase nocturne · Ton choix secret
                    </p>
                    {isWolfyNight && (
                      <button
                        type="button"
                        onClick={() => setWolfPanelOpen(false)}
                        className="shrink-0 min-h-[34px] px-2.5 py-1 rounded-xl bg-slate-950 border border-slate-700 text-[11px] font-bold text-slate-300 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Masquer</span>
                      </button>
                    )}
                  </div>
                  <h2 className="font-display text-lg font-extrabold text-white">
                    🧪 Sacoche du Pharmacien
                  </h2>
                  <p className="text-xs text-slate-300">
                    {isWolfyNight
                      ? 'Mode Wolfy simultané : choisis une protection préventive (Chouffe-Vie) ou un poison (Spéciale Rincette).'
                      : witchVictimDisplay
                        ? `Cible des loups : ${witchVictimDisplay}`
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
                    } else if (witchChoice.startsWith('save:')) {
                      onSend({
                        type: 'lg_witch_action',
                        action: 'save',
                        poisonTargetId: witchChoice.slice('save:'.length),
                      });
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
      {lg.stage === 'DAWN' && (() => {
        const corbeauMarked = lg.corbeauPenaltyPlayerId
          ? lg.players.find((p) => p.id === lg.corbeauPenaltyPlayerId && p.alive) ?? null
          : null;
        return (
          <div className="bg-slate-900 border border-amber-400/40 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
              <Sun className="w-4 h-4" />
              <span>Réveil du village (Nuit {lg.nightNumber})</span>
            </div>
            {lg.storyBanner && (
              <p className="text-xs italic text-amber-200/90 bg-slate-950/70 border border-amber-400/25 rounded-xl p-2.5">
                « {lg.storyBanner} »
              </p>
            )}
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
            {corbeauMarked && (
              <p className="p-2.5 rounded-xl bg-indigo-950/50 border border-indigo-400/45 text-xs font-bold text-indigo-200">
                🐦‍⬛ Corbeau : {corbeauMarked.name} débute le vote avec +2 voix !
              </p>
            )}
          </div>
        );
      })()}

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

      {(!isNightStage || !ritualWaiting || lg.ritual?.beat === 'PREP_CLOSE' || lg.ritual?.beat === 'INTERMISSION_REOPEN') && (
        <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              setLgGuideTab('roles');
              setLgGuideOpen(true);
            }}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-300" />
            <span>Expliquer les 10 rôles</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setLgGuideTab('walkthrough');
              setLgGuideOpen(true);
            }}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-rose-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-rose-300" />
            <span>Partie explicative</span>
          </button>
        </div>
      )}

      <LoupGarouGuideModal
        open={lgGuideOpen}
        onClose={() => setLgGuideOpen(false)}
        initialTab={lgGuideTab}
        initialRole={(myRole ?? 'loup') as LoupGarouRoleId}
        playerCount={lg.players.length}
      />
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
  const [nowMs, setNowMs] = useState(() => Date.now());
  const priv = roomState.partyPrivate;
  const others = priv?.quiSuisJeOthers ?? [];
  const myFoundWords = priv?.quiSuisJeMyFoundWords ?? [];
  const me = qs.players.find((p) => p.id === playerId);
  const activePlayer = qs.activePlayerId
    ? qs.players.find((p) => p.id === qs.activePlayerId) ?? null
    : null;
  const isMyTurn = qs.activePlayerId === playerId;
  const canPassTurn = isMyTurn || Boolean(qs.allowSelfNextTurn);
  const myReveal = qs.podiumReveals?.find((r) => r.playerId === playerId) ?? null;
  const categoryLabel = qs.categoryGroup
    ? QS_CATEGORY_GROUPS.find((c) => c.id === qs.categoryGroup)?.label
    : null;

  useEffect(() => {
    if (qs.stage !== 'PLAYING' || !qs.stageEndsAt) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [qs.stage, qs.stageEndsAt]);

  const turnSecLeft =
    qs.stage === 'PLAYING' && qs.stageEndsAt
      ? Math.max(0, Math.ceil((qs.stageEndsAt - nowMs) / 1000))
      : null;

  return (
    <div className="flex-1 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 border border-violet-500/35 rounded-2xl px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono font-bold text-violet-300">
            🎭 Qui Suis-Je ? · Tour {qs.roundNumber}
            {qs.maxRounds && qs.maxRounds > 0 ? `/${qs.maxRounds}` : ''}
          </span>
          {turnSecLeft !== null && (
            <span className="px-2 py-0.5 rounded bg-amber-400/15 border border-amber-400/40 font-mono text-[11px] font-bold text-amber-200 tabular-nums inline-flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>{turnSecLeft}s</span>
            </span>
          )}
        </div>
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
                  {categoryLabel ? ` · ${categoryLabel}` : ''}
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

            {canPassTurn && (
              <button
                type="button"
                onClick={() => onSend({ type: 'qs_next_turn' })}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-400 text-white font-display font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>
                  {isMyTurn
                    ? 'J’ai posé ma question · Tour suivant'
                    : 'Passer au joueur suivant'}
                </span>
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

function ImposteurPlayerStage({
  roomState,
  playerId,
  imp,
  onSend,
}: {
  roomState: RoomPublicState;
  playerId: string;
  imp: ImposteurPublicState;
  onSend: (msg: ClientMessage) => void;
}) {
  const [revealWord, setRevealWord] = useState(false);
  const [clueDraft, setClueDraft] = useState('');
  const [guessDraft, setGuessDraft] = useState('');

  const priv = roomState.partyPrivate;
  const myWord = priv?.impMyWord ?? null;
  const myRoleHint = priv?.impMyRoleHint ?? null;
  const myVote = priv?.impMyVoteTargetId ?? null;
  const me = imp.players.find((p) => p.id === playerId);
  const isAlive = me?.alive ?? true;
  const alivePlayers = imp.players.filter((p) => p.alive);
  const isMyClueTurn = imp.stage === 'CLUE_ROUND' && imp.activePlayerId === playerId;
  const activeCluePlayer = imp.activePlayerId
    ? imp.players.find((p) => p.id === imp.activePlayerId) ?? null
    : null;

  useEffect(() => {
    setClueDraft('');
    setGuessDraft('');
    setRevealWord(false);
  }, [imp.stage, imp.matchRound, imp.clueRoundNumber]);

  const roleMeta =
    myRoleHint && myRoleHint !== 'unknown' ? IMPOSTEUR_ROLES_META[myRoleHint] : null;

  return (
    <div className="flex-1 flex flex-col gap-4">
      {/* Header Status */}
      <div className="flex items-center justify-between gap-3 bg-slate-900/90 border border-cyan-500/35 rounded-2xl px-4 py-3">
        <span className="text-xs font-mono font-bold text-cyan-300">
          🕵️‍♂️ L’Imposteur · Manche {imp.matchRound}/{imp.roundsToWin}
        </span>
        <span className="font-mono text-sm font-extrabold text-amber-300 tabular-nums">
          {me?.score ?? 0} pts
        </span>
      </div>

      {/* Hold-to-Peek / Toggle Secret Word Card */}
      <div className="bg-slate-900 border border-cyan-500/35 rounded-2xl p-4 space-y-3">
        <button
          type="button"
          onClick={() => setRevealWord((v) => !v)}
          className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 hover:border-cyan-400/60 flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-cyan-400 shrink-0" />
            <div>
              <p className="text-xs font-bold text-white">
                {revealWord
                  ? myWord
                    ? `Mot secret : « ${myWord} »`
                    : '❓ Aucun mot (Mr. White !)'
                  : 'Mon mot secret (toucher pour afficher)'}
              </p>
              <p className="text-[11px] text-slate-400">
                {revealWord ? 'Touche pour masquer' : 'Voile anti-curieux activé'}
              </p>
            </div>
          </div>
          {revealWord ? (
            <EyeOff className="w-4 h-4 text-slate-400 shrink-0" />
          ) : (
            <Eye className="w-4 h-4 text-cyan-400 shrink-0" />
          )}
        </button>

        {revealWord && (
          <div className="p-3.5 rounded-xl border border-cyan-500/40 bg-slate-950/90 space-y-2 text-center">
            {myWord ? (
              <p className="font-display text-2xl font-extrabold text-cyan-300">
                « {myWord} »
              </p>
            ) : (
              <p className="font-display text-lg font-extrabold text-rose-300">
                ❓ AUCUN MOT — Tu es Mr. White !
              </p>
            )}
            {roleMeta ? (
              <p className="text-xs text-slate-200">
                <strong>
                  {roleMeta.emoji} {roleMeta.name} :
                </strong>{' '}
                {roleMeta.description}
              </p>
            ) : (
              <p className="text-xs text-slate-400">
                Rôle masqué (Undercover) : observe les indices autour de la table pour savoir si tu as le même mot que la majorité !
              </p>
            )}
          </div>
        )}
      </div>

      {/* WORD_REVEAL */}
      {imp.stage === 'WORD_REVEAL' && isAlive && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-center space-y-4">
          {imp.clueRoundNumber >= 2 && (
            <p className="inline-block px-3 py-1 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-xs font-mono font-bold text-cyan-200">
              🔄 Tour n°{imp.clueRoundNumber} · Nouveau mot secret !
            </p>
          )}
          <h2 className="font-display text-xl font-extrabold text-white">
            {imp.clueRoundNumber >= 2
              ? 'Mémorise ton NOUVEAU mot ci-dessus'
              : 'Mémorise ton mot secret ci-dessus'}
          </h2>
          <p className="text-xs text-slate-300">
            {imp.clueRoundNumber >= 2
              ? 'Ton rôle reste le même, seul le mot change pour ce nouveau tour. Referme le volet puis valide !'
              : 'Referme le volet puis valide pour lancer le tour d’indices.'}
          </p>
          <button
            type="button"
            disabled={me?.roleAcked}
            onClick={() => onSend({ type: 'imp_ack_role' })}
            className={`w-full min-h-[48px] px-5 py-3 rounded-xl font-display font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer ${
              me?.roleAcked
                ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300'
                : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950'
            }`}
          >
            <Check className="w-4 h-4" />
            <span>
              {me?.roleAcked
                ? 'Mot mémorisé ! On attend les autres…'
                : 'J’ai mémorisé mon mot'}
            </span>
          </button>
        </div>
      )}

      {/* DEAD SPECTATOR */}
      {!isAlive && imp.stage !== 'MR_WHITE_GUESS' && imp.stage !== 'PODIUM' && (
        <div className="bg-slate-900 border border-rose-500/40 rounded-2xl p-5 text-center space-y-2">
          <Skull className="w-9 h-9 text-rose-400 mx-auto" />
          <h2 className="font-display text-xl font-extrabold text-white">
            Tu as été éliminé(e)
          </h2>
          {me?.deathCause && <p className="text-xs text-rose-300">{me.deathCause}</p>}
          {me?.revealedRole && (() => {
            const rm = IMPOSTEUR_ROLES_META[me.revealedRole];
            return (
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border text-xs font-extrabold ${rm.badgeClass}`}
              >
                <span>{rm.emoji}</span>
                <span>{rm.name}</span>
              </span>
            );
          })()}
          <p className="text-xs text-slate-400">
            Chut ! Ne dévoile pas ton mot aux survivants.
          </p>
        </div>
      )}

      {/* CLUE_ROUND */}
      {imp.stage === 'CLUE_ROUND' && isAlive && (
        <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl p-5 space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-mono font-bold text-cyan-300">
              Tour d’indices n°{imp.clueRoundNumber}
            </p>
            <h2 className="font-display text-lg font-extrabold text-white">
              {isMyClueTurn
                ? 'À TOI de donner 1 indice !'
                : `Tour de ${activeCluePlayer?.name ?? '…'}`}
            </h2>
          </div>

          {isMyClueTurn && (
            imp.clueMode === 'written' ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = clueDraft.trim();
                  if (!clean) return;
                  onSend({ type: 'imp_submit_clue', clue: clean });
                  setClueDraft('');
                }}
                className="space-y-3"
              >
                <input
                  type="text"
                  maxLength={48}
                  value={clueDraft}
                  onChange={(e) => setClueDraft(e.target.value)}
                  placeholder="Ton indice en 1 mot ou expression…"
                  className="w-full h-12 px-4 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 focus:outline-none text-base text-white placeholder:text-slate-500"
                />
                <button
                  type="submit"
                  disabled={!clueDraft.trim()}
                  className="w-full min-h-[48px] rounded-xl bg-cyan-400 hover:bg-cyan-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-display font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Envoyer mon indice</span>
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() =>
                  onSend({
                    type: 'imp_submit_clue',
                    clue: '🗣️ Indice donné à l’oral',
                  })
                }
                className="w-full min-h-[48px] rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>J’ai donné mon indice à l’oral · Suivant</span>
              </button>
            )
          )}

          {imp.clues.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <p className="text-[11px] font-mono font-bold text-slate-400">
                Indices de la manche
              </p>
              {imp.clues.map((c, idx) => (
                <div
                  key={`${c.playerId}-${idx}`}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-bold text-slate-300">{c.playerName}</span>
                  <span className="font-extrabold text-cyan-300">« {c.text} »</span>
                </div>
              ))}
            </div>
          )}

          {imp.players.some((p) => !p.alive) && (
            <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-mono font-bold text-rose-300">Éliminé(s) :</span>
              {imp.players
                .filter((p) => !p.alive)
                .map((p) => {
                  const rm = p.revealedRole ? IMPOSTEUR_ROLES_META[p.revealedRole] : null;
                  return (
                    <span
                      key={p.id}
                      className={`px-2 py-0.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 ${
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
      {imp.stage === 'DISCUSSION_VOTE' && isAlive && (() => {
        const runoffIds = imp.voteRunoffIds ?? null;
        const isRunoff = imp.voteRound >= 2 && Boolean(runoffIds?.length);
        const candidates =
          runoffIds && runoffIds.length > 0
            ? alivePlayers.filter((p) => runoffIds.includes(p.id) && p.id !== playerId)
            : alivePlayers.filter((p) => p.id !== playerId);

        return (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3.5">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-lg bg-cyan-500/15 border border-cyan-400/40 text-[11px] font-mono font-bold text-cyan-300 inline-flex items-center gap-1.5">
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
                Qui est L’Imposteur (ou Mr. White) ?
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {candidates.map((p) => {
                const picked = myVote === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSend({ type: 'imp_vote', targetId: p.id })}
                    className={`min-h-[48px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer ${
                      picked
                        ? 'bg-rose-500/25 border-rose-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-200 hover:border-slate-600'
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
              onClick={() => onSend({ type: 'imp_vote', targetId: 'skip' })}
              className={`w-full min-h-[42px] rounded-xl border text-xs font-bold cursor-pointer ${
                myVote === 'skip'
                  ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Passer / Vote blanc
            </button>

            {imp.players.some((p) => !p.alive) && (
              <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-mono font-bold text-rose-300">Éliminé(s) :</span>
                {imp.players
                  .filter((p) => !p.alive)
                  .map((p) => {
                    const rm = p.revealedRole ? IMPOSTEUR_ROLES_META[p.revealedRole] : null;
                    return (
                      <span
                        key={p.id}
                        className={`px-2 py-0.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 ${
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
      {imp.stage === 'VOTE_REVEAL' && (
        <div className="bg-slate-900 border border-amber-400/45 rounded-2xl p-5 space-y-3.5">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-xs font-mono">
            <Scale className="w-4 h-4" />
            <span>Dépouillement officiel · Tour {imp.voteRound}</span>
          </div>
          <h2 className="font-display text-lg font-extrabold text-white">
            {imp.voteResult ?? 'Résultat du vote'}
          </h2>
          {imp.voteSummary?.outcome === 'eliminated' && imp.voteSummary.eliminatedRole && (() => {
            const elimMeta = IMPOSTEUR_ROLES_META[imp.voteSummary.eliminatedRole];
            return (
              <div
                className={`rounded-xl p-3.5 border flex items-center justify-between gap-3 ${elimMeta.badgeClass}`}
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-mono font-bold opacity-85">
                    Rôle révélé
                  </p>
                  <p className="font-display text-base font-extrabold text-white truncate">
                    {imp.voteSummary.eliminatedName ?? 'Joueur éliminé'}
                  </p>
                </div>
                <span className="px-3 py-1.5 rounded-lg bg-slate-950/60 border border-current/30 text-sm font-extrabold inline-flex items-center gap-1.5 shrink-0">
                  <span>{elimMeta.emoji}</span>
                  <span>{elimMeta.name}</span>
                </span>
              </div>
            );
          })()}
          {imp.voteBreakdown && imp.voteBreakdown.length > 0 && (
            <div className="space-y-1.5">
              {imp.voteBreakdown.map((entry) => (
                <div
                  key={entry.voterId}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <PlayerAvatar avatar={entry.voterAvatar} alt={entry.voterName} size="xs" />
                    <span className="font-bold text-white truncate">{entry.voterName}</span>
                  </div>
                  <span className="font-bold text-cyan-300 truncate">
                    → {entry.targetName}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MR_WHITE_GUESS */}
      {imp.stage === 'MR_WHITE_GUESS' && (
        <div className="bg-slate-900 border border-rose-500/60 rounded-2xl p-5 space-y-4">
          {imp.pendingMrWhiteId === playerId ? (
            <>
              <h2 className="font-display text-xl font-extrabold text-rose-300">
                ❓ Dernière chance : devine le mot du village !
              </h2>
              <p className="text-xs text-slate-300">
                Si tu écris le mot exact des Civils, tu voles la manche (+4 pts) !
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const g = guessDraft.trim();
                  if (!g) return;
                  onSend({ type: 'imp_mr_white_guess', guess: g });
                  setGuessDraft('');
                }}
                className="space-y-3"
              >
                <input
                  type="text"
                  maxLength={50}
                  value={guessDraft}
                  onChange={(e) => setGuessDraft(e.target.value)}
                  placeholder="Quel était le mot secret des Civils ?"
                  className="w-full h-12 px-4 rounded-xl bg-slate-950 border border-slate-700 focus:border-rose-400 focus:outline-none text-base text-white placeholder:text-slate-500"
                />
                <button
                  type="submit"
                  disabled={!guessDraft.trim()}
                  className="w-full min-h-[48px] rounded-xl bg-rose-500 hover:bg-rose-400 disabled:bg-slate-800 text-white font-display font-extrabold text-sm cursor-pointer"
                >
                  Tenter ce mot 🎯
                </button>
              </form>
            </>
          ) : (
            <p className="text-center text-sm text-rose-200 font-semibold py-4">
              ❓ Mr. White tente de deviner le mot du village…
            </p>
          )}
        </div>
      )}

      {/* PODIUM */}
      {imp.stage === 'PODIUM' && (
        <div className="bg-slate-900 border border-cyan-400/50 rounded-2xl p-5 space-y-3.5">
          <h2 className="font-display text-xl font-extrabold text-white text-center">
            {imp.winnerSide === 'civils'
              ? '🍺 Victoire des Civils !'
              : imp.winnerSide === 'mr_white'
                ? '❓ Hold-up de Mr. White !'
                : '🕵️‍♂️ Victoire des Imposteurs !'}
          </h2>
          {imp.winReason && (
            <p className="text-xs text-slate-300 text-center">{imp.winReason}</p>
          )}
          {(imp.villageWordOnPodium || imp.imposteurWordOnPodium) && (
            <div className="grid grid-cols-2 gap-2 text-center text-xs">
              <div className="p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40">
                <p className="text-emerald-300 font-bold">Civils</p>
                <p className="font-display text-sm font-extrabold text-white">
                  {imp.villageWordOnPodium ?? '—'}
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-cyan-950/40 border border-cyan-500/40">
                <p className="text-cyan-300 font-bold">Imposteur</p>
                <p className="font-display text-sm font-extrabold text-white">
                  {imp.imposteurWordOnPodium ?? '—'}
                </p>
              </div>
            </div>
          )}
          <div className="space-y-1.5">
            {[...imp.players]
              .sort((a, b) => b.score - a.score)
              .map((p) => {
                const rm = p.revealedRole ? IMPOSTEUR_ROLES_META[p.revealedRole] : null;
                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950/70 border border-slate-800 text-xs"
                  >
                    <span className="font-bold text-white truncate">
                      {p.name} ·{' '}
                      <span className="text-cyan-300">
                        {rm ? `${rm.emoji} ${rm.name}` : '—'}
                      </span>
                    </span>
                    <span className="font-mono font-extrabold text-amber-300 tabular-nums shrink-0">
                      {p.score} pts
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
  if (party.game === 'imposteur') {
    return (
      <ImposteurPlayerStage
        roomState={roomState}
        playerId={playerId}
        imp={party.imposteur}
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
      <NewPartyPlayerStage
        roomState={roomState}
        playerId={playerId}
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
