import { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Eye, HelpCircle, Play, Sparkles, Trophy, Users, X } from 'lucide-react';
import { LOUP_GAROU_ROLES_META, PARTY_GAMES_META } from '../../shared/partyData';
import type { LoupGarouRoleId, PartyGameId } from '../../shared/types';
import { getGameTheme } from '../lib/gameThemes';
import { CodeBarakGuideModal, type CbGuideTab } from './CodeBarakGuideModal';
import { LoupGarouGuideModal, type LgGuideTab } from './LoupGarouGuideModal';

interface ModeRulesModalProps {
  open: boolean;
  onClose: () => void;
  initialGame?: PartyGameId;
}

const LG_ROLE_ORDER: LoupGarouRoleId[] = [
  'loup',
  'voyante',
  'sorciere',
  'chasseur',
  'cupidon',
  'salvateur',
  'corbeau',
  'ancien',
  'petite_fille',
  'villageois',
];

export function ModeRulesModal({
  open,
  onClose,
  initialGame = 'quiz',
}: ModeRulesModalProps) {
  const [activeTab, setActiveTab] = useState<PartyGameId>(initialGame);
  const [lgGuideOpen, setLgGuideOpen] = useState(false);
  const [lgGuideTab, setLgGuideTab] = useState<LgGuideTab>('walkthrough');
  const [lgGuideRole, setLgGuideRole] = useState<LoupGarouRoleId>('loup');
  const [cbGuideOpen, setCbGuideOpen] = useState(false);
  const [cbGuideTab, setCbGuideTab] = useState<CbGuideTab>('walkthrough');

  useEffect(() => {
    if (open) {
      setActiveTab(initialGame);
    } else {
      setLgGuideOpen(false);
      setCbGuideOpen(false);
    }
  }, [open, initialGame]);

  if (!open) return null;

  const gameMeta =
    PARTY_GAMES_META.find((g) => g.id === activeTab) ?? PARTY_GAMES_META[0];
  const gameTheme = getGameTheme(gameMeta.id);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="mode-rules-title"
    >
      <div
        className={`w-full max-w-4xl max-h-[90vh] overflow-y-auto border rounded-3xl p-5 sm:p-7 space-y-5 shadow-2xl ${gameTheme.surfaceClass} ${gameTheme.cardBorderClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0"
              style={{
                backgroundColor: `${gameMeta.accentHex}20`,
                borderColor: `${gameMeta.accentHex}66`,
                color: gameMeta.accentHex,
              }}
            >
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="mode-rules-title"
                className="font-display text-xl sm:text-2xl font-extrabold text-white"
              >
                Règles officielles — {gameMeta.shortTitle}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {gameMeta.badgeText} · {gameMeta.minPlayersLabel} · Règles 100 % propres à ce jeu
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
            aria-label="Fermer la fenêtre des règles"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 11 Game Rule Tabs */}
        <div className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 p-2 rounded-2xl border ${gameTheme.surfaceSubtleClass}`}>
          {PARTY_GAMES_META.map((g) => {
            const isActive = g.id === activeTab;
            const tabTheme = getGameTheme(g.id);
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveTab(g.id)}
                className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap truncate flex items-center justify-center gap-1.5 cursor-pointer ${
                  isActive
                    ? tabTheme.activeTabClass
                    : 'bg-slate-900/75 border-slate-800 text-slate-300 hover:text-white hover:border-slate-600'
                }`}
              >
                <span aria-hidden="true">{tabTheme.glyph}</span>
                <span className="truncate">{g.tabLabel}</span>
              </button>
            );
          })}
        </div>

        {activeTab === 'quiz' ? (
          <div className="space-y-4 text-sm text-slate-200 leading-relaxed">
            <section className="bg-slate-950/70 border border-amber-500/30 rounded-2xl p-4 space-y-2">
              <h3 className="font-display text-base font-bold text-amber-300">
                Principe de BarakQuiz
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                {gameMeta.detailedRules.overview}
              </p>
              <p className="text-xs text-slate-400">{gameMeta.detailedRules.setup}</p>
            </section>

            {/* Comptage des points */}
            <section className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <h3 className="font-display text-base font-bold text-amber-400">
                1. Système de comptage des points (échelle 500 / 1 000)
              </h3>
              <div className="space-y-2 text-xs sm:text-sm text-slate-300">
                <p>
                  <strong className="text-white">Barème Apéro (par défaut) :</strong>
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-1">
                  <li>
                    <span className="font-mono font-bold text-emerald-400">+1 000 pts</span> — 1er à répondre juste
                  </li>
                  <li>
                    <span className="font-mono font-bold text-amber-300">+750 pts</span> — 2e à répondre juste
                  </li>
                  <li>
                    <span className="font-mono font-bold text-slate-100">+500 pts</span> — autres bonnes réponses
                  </li>
                  <li>
                    <span className="font-mono font-bold text-slate-400">0 pt</span> — dernier à répondre juste (dès 3 bonnes)
                  </li>
                  <li>
                    <span className="font-mono font-bold text-rose-400">-500 pts</span> — mauvaise réponse
                  </li>
                  <li>
                    <span className="font-mono font-bold text-slate-400">0 pt</span> — pas de réponse
                  </li>
                </ul>
                <div className="pt-2 border-t border-slate-800/80 space-y-1 text-slate-300">
                  <p>
                    <strong className="text-white">Mode Classique (style Kahoot · 500 à 1 000 pts) :</strong>{' '}
                    basé sur le chrono exact : 500 pts de base + jusqu’à +500 pts selon la vitesse, 0 pt sur erreur (sauf Quitte ou Double / Subsidiaire).
                  </p>
                </div>
              </div>
            </section>

            {/* Solo & Équipes */}
            <section className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-1.5">
              <h3 className="font-display text-base font-bold text-white">
                2. Solo ou Mode Équipes (2, 3 ou 4 équipes)
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                En mode équipes, chaque joueur choisit son camp (ou l’animateur équilibre automatiquement). Les points individuels s’additionnent pour le podium des équipes.
              </p>
            </section>

            {/* Quitte ou Double */}
            <section className="bg-slate-950/70 border border-amber-500/30 rounded-2xl p-4 space-y-1.5">
              <h3 className="font-display text-base font-bold text-amber-300">
                3. Mode Pari : Quitte ou Double (20 à 30 % des manches max)
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                Avant la question, l’écran affiche uniquement la catégorie et le thème. Tu choisis{' '}
                <strong className="text-white">Mise normale (x1)</strong> ou{' '}
                <strong className="text-amber-300">Quitte ou Double (x2)</strong> : gains doublés si juste, pénalité doublée (-1 000 pts en Apéro, -500 pts en Classique) si erreur.
              </p>
            </section>

            {/* Mort Subite */}
            <section className="bg-slate-950/70 border border-rose-500/30 rounded-2xl p-4 space-y-1.5">
              <h3 className="font-display text-base font-bold text-rose-300">
                4. Mode Mort Subite (Dernier survivant)
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                Sur les manches Mort Subite, une erreur élimine immédiatement le joueur. Si tous les survivants ratent la même question, repêchage collectif !
              </p>
            </section>

            {/* Questions subsidiaires */}
            <section className="bg-slate-950/70 border border-emerald-500/30 rounded-2xl p-4 space-y-1.5">
              <h3 className="font-display text-base font-bold text-emerald-300">
                5. Questions Subsidiaires (Pot à partager)
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                Erreur = <strong className="text-rose-300">-2 500 pts</strong> versés dans le pot. Passer ={' '}
                <strong className="text-amber-300">-250 pts</strong> dans le pot (sans élimination). Les bonnes réponses se partagent le pot total.
              </p>
            </section>

            {/* Jokers */}
            <section className="bg-slate-950/70 border border-sky-500/30 rounded-2xl p-4 space-y-1.5">
              <h3 className="font-display text-base font-bold text-sky-300">
                6. Jokers individuels (50/50 & Bouclier) & Revue au Podium
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                1× <strong className="text-sky-300">50/50</strong> (barre 2 mauvaises options) et 1×{' '}
                <strong className="text-emerald-300">Bouclier 🛡️</strong> (annule perte et élimination). En fin de partie, chaque joueur peut revoir toutes les questions avec ses réponses et les corrections.
              </p>
            </section>
          </div>
        ) : (
          <div className="space-y-4 text-sm text-slate-200 leading-relaxed">
            {/* Overview + Setup */}
            <section
              className={`bg-slate-950/70 border rounded-2xl p-4 space-y-2 ${gameMeta.cardBorderClass}`}
            >
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 shrink-0" style={{ color: gameMeta.accentHex }} />
                <h3 className="font-display text-base font-bold text-white">
                  1. Principe & Mise en place ({gameMeta.shortTitle})
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-200">
                {gameMeta.detailedRules.overview}
              </p>
              <p className="text-xs text-slate-400 pt-1 border-t border-slate-800/80">
                <strong className="text-slate-200">Mise en place :</strong>{' '}
                {gameMeta.detailedRules.setup}
              </p>
            </section>

            {activeTab === 'loup_garou' && (
              <section className="bg-indigo-950/40 border border-indigo-400/50 rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-indigo-300 font-display text-base font-bold">
                    <Eye className="w-4 h-4 shrink-0" />
                    <span>Rituel Bips &amp; Yeux Fermés + Voile anti-curieux</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setLgGuideTab('walkthrough');
                        setLgGuideOpen(true);
                      }}
                      className="min-h-[36px] px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Voir une partie explicative</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLgGuideTab('roles');
                        setLgGuideRole('loup');
                        setLgGuideOpen(true);
                      }}
                      className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-bold whitespace-nowrap cursor-pointer"
                    >
                      Guide détaillé des rôles
                    </button>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-indigo-100">
                  Par défaut, l’écran central orchestre toute la nuit : lecture du rôle avant le <strong className="text-white">1er Bip</strong> (fermer les yeux), <strong className="text-white">2e Bip</strong> (seul le rôle appelé agit sur son téléphone), puis <strong className="text-white">3e Bip</strong> pour rouvrir les yeux et lire le rôle suivant ! En option, le mode discret yeux ouverts permet à tous de garder un écran identique protégé par un voile anti-curieux.
                </p>
              </section>
            )}

            {activeTab === 'codenames' && (
              <section className="bg-sky-950/35 border border-sky-400/50 rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sky-300 font-display text-base font-bold">
                    <Eye className="w-4 h-4 shrink-0" />
                    <span>Démo visuelle TV + Téléphones &amp; Clé Secrète</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCbGuideTab('walkthrough');
                        setCbGuideOpen(true);
                      }}
                      className="min-h-[36px] px-3 py-1.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Voir une partie explicative</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCbGuideTab('roles');
                        setCbGuideOpen(true);
                      }}
                      className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-bold whitespace-nowrap cursor-pointer"
                    >
                      Rôles &amp; Cartes
                    </button>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-sky-100">
                  Découvre en 6 étapes comment la grille 5×5 s’affiche sur l’écran central pendant que les Maîtres-Espions consultent leur carte colorée secrète sur leur téléphone pour envoyer un indice en 1 mot + chiffre.
                </p>
              </section>
            )}

            {/* Turn Steps */}
            <section className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: gameMeta.accentHex }} />
                <h3 className="font-display text-base font-bold text-white">
                  2. Déroulé d’une manche
                </h3>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                {gameMeta.detailedRules.turnSteps.map((step) => (
                  <li
                    key={step}
                    className="rounded-xl bg-slate-900/70 border border-slate-800/80 px-3 py-2"
                  >
                    {step}
                  </li>
                ))}
              </ul>
            </section>

            {/* Scoring or Roles */}
            <section className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 shrink-0" style={{ color: gameMeta.accentHex }} />
                <h3 className="font-display text-base font-bold text-white">
                  {activeTab === 'loup_garou'
                    ? '3. Les 10 Rôles Oufti de Barakiville'
                    : activeTab === 'codenames'
                      ? '3. Rôles & Répartition des 25 cartes'
                      : activeTab === 'qui_suis_je'
                        ? '3. Points & Règle de Qui Suis-Je ?'
                        : activeTab === 'imposteur'
                          ? '3. Rôles & Points de L’Imposteur'
                          : activeTab === 'mouton'
                            ? '3. Points & Règle du Mouton Noir'
                            : activeTab === 'time_bomb'
                              ? '3. Rôles secrets & Cartes Time Bomb'
                              : activeTab === 'fake_artist'
                                ? '3. Rôles & Points du Faux Artiste'
                                : activeTab === 'jackbox'
                                  ? '3. Barème & Bonus BarakBox'
                                  : activeTab === 'blooket'
                                    ? '3. Coffres Mystères & Bonus Or'
                                    : `3. Rôles & Points — ${gameMeta.shortTitle}`}
                </h3>
              </div>

              {activeTab === 'loup_garou' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {LG_ROLE_ORDER.map((rid) => {
                    const r = LOUP_GAROU_ROLES_META[rid];
                    return (
                      <button
                        key={rid}
                        type="button"
                        onClick={() => {
                          setLgGuideRole(rid);
                          setLgGuideTab('roles');
                          setLgGuideOpen(true);
                        }}
                        className={`rounded-xl border p-3 text-left space-y-1.5 hover:brightness-110 transition-all cursor-pointer ${r.accentClass}`}
                      >
                        <p className="font-display text-sm font-extrabold text-white">
                          {r.emoji} {r.name}{' '}
                          <span className="text-[11px] font-normal text-slate-300">
                            ({r.classicName})
                          </span>
                        </p>
                        <p className="text-[11px] font-semibold text-amber-200/90">
                          {r.camp === 'loups' ? 'Loups' : 'Village'} · {r.whenActive}
                        </p>
                        <p className="text-xs text-slate-200 leading-snug">
                          {r.description}
                        </p>
                        <p className="text-[11px] text-slate-300/90 leading-snug">
                          <strong className="text-white">Sur téléphone :</strong> {r.phoneAction}
                        </p>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                  {gameMeta.detailedRules.scoringOrRoles.map((item) => (
                    <li
                      key={item}
                      className="rounded-xl bg-slate-900/70 border border-slate-800/80 px-3 py-2"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Win Condition + Tips */}
            <section className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 shrink-0 text-amber-400" />
                <h3 className="font-display text-base font-bold text-white">
                  4. Comment gagner ?
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-200">
                {gameMeta.detailedRules.winCondition}
              </p>
              <p className="text-xs text-slate-400 pt-2 border-t border-slate-800/80 flex items-start gap-1.5">
                <Sparkles className="w-3.5 h-3.5 shrink-0 text-amber-400 mt-0.5" />
                <span>
                  <strong className="text-slate-200">Astuce :</strong>{' '}
                  {gameMeta.detailedRules.tips}
                </span>
              </p>
            </section>
          </div>
        )}

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800">
          <span className="text-[11px] text-slate-500">Oufti BarakQuiz by Doudou</span>
          <button
            type="button"
            onClick={onClose}
            className={`min-h-[44px] px-6 py-2.5 rounded-xl font-display text-sm font-extrabold cursor-pointer ${gameTheme.primaryBtnClass}`}
          >
            Compris, on joue !
          </button>
        </div>
      </div>

      <LoupGarouGuideModal
        open={lgGuideOpen}
        onClose={() => setLgGuideOpen(false)}
        initialTab={lgGuideTab}
        initialRole={lgGuideRole}
      />

      <CodeBarakGuideModal
        open={cbGuideOpen}
        onClose={() => setCbGuideOpen(false)}
        initialTab={cbGuideTab}
      />
    </div>
  );
}
