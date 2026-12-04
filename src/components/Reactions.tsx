import { useState } from 'react';
import { QUICK_REACTIONS, type ReactionEvent } from '../../shared/types';
import { PlayerAvatar } from './PlayerAvatar';

export function FloatingReactions({ reactions }: { reactions: ReactionEvent[] }) {
  if (reactions.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed bottom-24 right-4 sm:right-8 z-50 flex flex-col items-end gap-2 max-w-[280px]"
      aria-live="polite"
    >
      {reactions.map((r) => (
        <div
          key={r.id}
          className="animate-float-reaction bg-slate-900/95 border border-slate-700/80 text-slate-100 rounded-2xl px-4 py-2.5 shadow-xl flex items-center gap-2.5"
        >
          <PlayerAvatar avatar={r.playerAvatar} alt={r.playerName} size="sm" />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-amber-400 truncate">
              {r.playerName}
            </div>
            <div className="text-sm font-medium text-white truncate">{r.text}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ReactionBar({
  onSend,
  disabled = false,
}: {
  onSend: (text: string) => void;
  disabled?: boolean;
}) {
  const [cooldown, setCooldown] = useState(false);

  const handleTap = (text: string) => {
    if (disabled || cooldown) return;
    onSend(text);
    setCooldown(true);
    window.setTimeout(() => setCooldown(false), 900);
  };

  return (
    <div className="w-full">
      <p className="text-xs font-medium text-slate-400 mb-2">
        Envoyer une vanne à la table
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {QUICK_REACTIONS.map((text) => (
          <button
            key={text}
            type="button"
            disabled={disabled || cooldown}
            onClick={() => handleTap(text)}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 active:scale-[0.97] disabled:opacity-50 border border-slate-700/70 text-xs sm:text-sm font-medium text-slate-100 transition-all cursor-pointer truncate"
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
