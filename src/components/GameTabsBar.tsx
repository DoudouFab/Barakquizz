import { PARTY_GAMES_META, type PartyGameThemeMeta } from '../../shared/partyData';
import type { PartyGameId } from '../../shared/types';

interface GameTabsBarProps {
  selectedGame: PartyGameId;
  onSelectGame: (game: PartyGameId) => void;
  activeTableGame?: PartyGameId | null;
  compact?: boolean;
}

const GAME_GLYPHS: Record<PartyGameId, string> = {
  quiz: '🍟',
  mouton: '🐑',
  codenames: '🕵️',
  loup_garou: '🐺',
  qui_suis_je: '🎭',
  imposteur: '🕵️‍♂️',
};

export function GameTabsBar({
  selectedGame,
  onSelectGame,
  activeTableGame = null,
  compact = false,
}: GameTabsBarProps) {
  return (
    <div
      role="tablist"
      aria-label="Choisir le jeu de soirée"
      className="flex items-stretch gap-2 overflow-x-auto pb-1 -mx-1 px-1"
    >
      {PARTY_GAMES_META.map((meta: PartyGameThemeMeta) => {
        const isSelected = selectedGame === meta.id;
        const isLiveTable = activeTableGame === meta.id;
        return (
          <button
            key={meta.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onSelectGame(meta.id)}
            className={`min-h-[44px] ${
              compact ? 'px-3.5 py-2' : 'px-4 py-2.5'
            } rounded-xl border text-left flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isSelected
                ? meta.activeTabClass
                : 'bg-slate-900/90 hover:bg-slate-800 border-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            <span className="text-lg leading-none shrink-0" aria-hidden="true">
              {GAME_GLYPHS[meta.id]}
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-display text-xs sm:text-sm font-extrabold">
                {meta.tabLabel}
              </span>
              {!compact && (
                <span
                  className={`text-[11px] font-medium ${
                    isSelected
                      ? meta.id === 'loup_garou'
                        ? 'text-rose-100'
                        : 'text-slate-900/80'
                      : 'text-slate-400'
                  }`}
                >
                  {isLiveTable ? 'Table active' : meta.minPlayersLabel}
                </span>
              )}
              {compact && isLiveTable && !isSelected && (
                <span className="text-[10px] font-semibold text-amber-300">
                  En cours
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
