import { useEffect, useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  Lock,
  Moon,
  Send,
  Shield,
  Skull,
  Sparkles,
  Sun,
} from 'lucide-react';
import { LOUP_GAROU_ROLES_META } from '../../shared/partyData';
import type {
  ClientMessage,
  CodenamesCardColor,
  CodenamesPublicState,
  LoupGarouPublicState,
  MoutonPublicState,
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
  const [revealRole, setRevealRole] = useState(false);
  const [selected1, setSelected1] = useState<string | null>(null);
  const [selected2, setSelected2] = useState<string | null>(null);
  const [decoyIdx, setDecoyIdx] = useState<number | null>(null);
  const [witchChoice, setWitchChoice] = useState<string | null>(null);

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
    setDecoyIdx(null);
    setWitchChoice(null);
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
        const decoySlotCount = Math.max(4, alivePlayers.length);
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
                  <p className="text-xs font-mono font-bold text-indigo-300">
                    🌙 Phase nocturne · Validation
                  </p>
                  <h2 className="font-display text-lg font-extrabold text-white">
                    Je ne vote pas
                  </h2>
                  <p className="text-xs text-slate-300">
                    Sélectionne une case « Je ne vote pas » puis confirme en bas.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {Array.from({ length: decoySlotCount }).map((_, idx) => {
                    const picked = decoyIdx === idx;
                    return (
                      <button
                        key={`decoy-${idx}`}
                        type="button"
                        onClick={() => setDecoyIdx(idx)}
                        className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center cursor-pointer ${
                          picked
                            ? 'bg-indigo-500/25 border-indigo-400 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-300'
                        }`}
                      >
                        <span className="truncate">Je ne vote pas</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={decoyIdx === null}
                  onClick={() => onSend({ type: 'lg_night_action', targetId: 'decoy' })}
                  className="w-full min-h-[48px] rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:bg-slate-800 disabled:text-slate-500 text-white font-display font-extrabold text-sm cursor-pointer"
                >
                  Je ne vote pas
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
            ) : lg.stage === 'NIGHT_LOUPS' ? (
              <>
                <div className="space-y-1">
                  <p className="text-xs font-mono font-bold text-indigo-300">
                    🌙 Phase nocturne · Ton choix secret
                  </p>
                  <h2 className="font-display text-lg font-extrabold text-white">
                    🐺 Désigner une victime
                  </h2>
                  <p className="text-xs text-slate-300">
                    Sélectionne la proie des Baraki-Garous puis confirme en bas.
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
                  Valider la proie
                </button>
              </>
            ) : (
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

      {/* DAY VOTE */}
      {lg.stage === 'DAY_VOTE' && isAlive && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <h2 className="font-display text-lg font-extrabold text-white">
            Vote du village : qui éliminer ?
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {alivePlayers
              .filter((p) => p.id !== playerId)
              .map((p) => {
                const picked = myPlayer?.dayVoteTargetId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSend({ type: 'lg_day_vote', targetId: p.id })}
                    className={`min-h-[46px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer ${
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
            onClick={() => onSend({ type: 'lg_day_vote', targetId: 'skip' })}
            className={`w-full min-h-[42px] rounded-xl border text-xs font-bold cursor-pointer ${
              myPlayer?.dayVoteTargetId === 'skip'
                ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Passer / Vote blanc
          </button>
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
  return (
    <LoupGarouPlayerStage
      roomState={roomState}
      playerId={playerId}
      lg={party.loupGarou}
      onSend={onSend}
    />
  );
}
