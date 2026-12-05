import { HelpCircle, X } from 'lucide-react';

interface ModeRulesModalProps {
  open: boolean;
  onClose: () => void;
}

export function ModeRulesModal({ open, onClose }: ModeRulesModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="mode-rules-title"
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-7 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/40 text-amber-400 flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="mode-rules-title"
                className="font-display text-xl sm:text-2xl font-extrabold text-white"
              >
                Règles des modes & comptage des points
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Tout savoir avant de lancer la table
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

        <div className="space-y-4 text-sm text-slate-200 leading-relaxed">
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
                  <span className="font-mono font-bold text-emerald-400">+1 000 pts</span> — 1er à
                  répondre juste
                </li>
                <li>
                  <span className="font-mono font-bold text-amber-300">+750 pts</span> — 2e à
                  répondre juste
                </li>
                <li>
                  <span className="font-mono font-bold text-slate-100">+500 pts</span> — autres
                  bonnes réponses
                </li>
                <li>
                  <span className="font-mono font-bold text-slate-400">0 pt</span> — dernier à
                  répondre juste (dès 3 bonnes)
                </li>
                <li>
                  <span className="font-mono font-bold text-rose-400">-500 pts</span> — mauvaise
                  réponse
                </li>
                <li>
                  <span className="font-mono font-bold text-slate-400">0 pt</span> — pas de
                  réponse
                </li>
              </ul>
              <div className="pt-2 border-t border-slate-800/80 space-y-1 text-slate-300">
                <p>
                  <strong className="text-white">Mode Classique (style Kahoot · 500 à 1 000 pts) :</strong>{' '}
                  système alternatif basé sur le chrono exact plutôt que sur le classement d’arrivée :
                </p>
                <ul className="space-y-1 pl-2 text-slate-400">
                  <li>
                    • <strong className="text-slate-200">Bonne réponse :</strong> 500 pts de base + jusqu’à +500 pts selon ta rapidité (ex. très rapide ≈ 950 pts, juste avant la fin ≈ 520 pts).
                  </li>
                  <li>
                    • <strong className="text-slate-200">Mauvaise réponse / pas de réponse :</strong> 0 pt (sauf en <em>Quitte ou Double</em> à -500 pts ou en <em>Subsidiaire</em>).
                  </li>
                  <li>
                    • <strong className="text-slate-200">Bonus série (si activé) :</strong> +250 pts dès 3 bonnes réponses d’affilée en Barème Apéro, ou +100 pts par bonne réponse d’affilée (max +400 pts) en Classique.
                  </li>
                  <li>
                    • <strong className="text-slate-200">Dernière question x2 (si activé) :</strong> double les points positifs du dernier tour.
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Solo & Équipes */}
          <section className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-1.5">
            <h3 className="font-display text-base font-bold text-white">
              2. Solo ou Mode Équipes (2, 3 ou 4 équipes)
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              En mode équipes, chaque joueur choisit son camp sur son téléphone (ou l’animateur
              équilibre automatiquement). Les points individuels s’additionnent pour le classement
              et le podium final des équipes.
            </p>
          </section>

          {/* Quitte ou Double */}
          <section className="bg-slate-950/70 border border-amber-500/30 rounded-2xl p-4 space-y-1.5">
            <h3 className="font-display text-base font-bold text-amber-300">
              3. Mode Pari : Quitte ou Double
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Sur certaines manches spéciales (20 à 30 % de la partie, afin de laisser 70 à 80 %
              des questions en règles de base), l’écran affiche uniquement la{' '}
              <strong className="text-white">catégorie</strong> et le{' '}
              <strong className="text-white">thème</strong> — jamais le niveau de difficulté ni
              l’intitulé de la question. Chaque joueur choisit sur son téléphone :{' '}
              <strong className="text-white">Mise normale (x1)</strong> ou{' '}
              <strong className="text-amber-300">Quitte ou Double (x2)</strong>.
            </p>
            <p className="text-xs text-slate-400">
              Bonne réponse = gains doublés (x2). Erreur ou temps écoulé avec Quitte ou Double =
              pénalité doublée (-1 000 pts en Barème Apéro, -500 pts en Classique).
            </p>
          </section>

          {/* Mort Subite */}
          <section className="bg-slate-950/70 border border-rose-500/30 rounded-2xl p-4 space-y-1.5">
            <h3 className="font-display text-base font-bold text-rose-300">
              4. Mode Mort Subite (Dernier survivant)
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Lors des manches Mort Subite (réparties sur 20 à 30 % de la partie), chaque mauvaise
              réponse (ou temps dépassé) élimine immédiatement le joueur, qui passe en spectateur
              jusqu’à la fin. Dès qu’il ne reste plus qu’un seul survivant, la partie s’arrête et le
              couronne champion !
            </p>
            <p className="text-xs text-slate-400">
              Règle anti-blocage : si tous les survivants encore en jeu ratent la même question,
              personne n’est éliminé (repêchage collectif).
            </p>
          </section>

          {/* Questions subsidiaires */}
          <section className="bg-slate-950/70 border border-emerald-500/30 rounded-2xl p-4 space-y-1.5">
            <h3 className="font-display text-base font-bold text-emerald-300">
              5. Questions Subsidiaires (Pot à partager)
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Certaines questions de la partie (dans la limite de 20 à 30 % de manches spéciales
              cumulées) deviennent des manches à pot commun :
            </p>
            <ul className="space-y-1 text-xs sm:text-sm text-slate-300 pl-1">
              <li>
                • <strong className="text-rose-300">Mauvaise réponse : -2 500 pts</strong> (les
                2 500 pts vont dans le pot à partager).
              </li>
              <li>
                • <strong className="text-amber-300">Ne pas participer / Passer : -250 pts</strong>{' '}
                (250 pts ajoutés au pot à partager ; pas d’élimination en Mort Subite).
              </li>
              <li>
                • <strong className="text-emerald-300">Bonne réponse :</strong> tous les gagnants se
                partagent équitablement le pot total. Si le partage n’est pas divisible, les
                joueurs ayant répondu le plus vite reçoivent les points en surplus !
              </li>
            </ul>
          </section>

          {/* Jokers individuels */}
          <section className="bg-slate-950/70 border border-sky-500/30 rounded-2xl p-4 space-y-1.5">
            <h3 className="font-display text-base font-bold text-sky-300">
              6. Jokers individuels (50/50 & Bouclier)
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Lorsqu’ils sont activés, chaque joueur démarre la partie avec deux jokers secrets à
              utiliser quand il le souhaite (1 fois chacun sur toute la partie) :
            </p>
            <ul className="space-y-1 text-xs sm:text-sm text-slate-300 pl-1">
              <li>
                • <strong className="text-sky-300">50/50 :</strong> barre 2 mauvaises réponses en
                privé sur ton téléphone pour cette question.
              </li>
              <li>
                • <strong className="text-emerald-300">Bouclier 🛡️ :</strong> annule toute perte de
                points sur cette manche (0 pt au lieu de -500 / -1 000 / -2 500) ET te protège de
                l’élimination en Mort Subite !
              </li>
            </ul>
          </section>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-sm font-extrabold cursor-pointer"
          >
            Compris, on joue !
          </button>
        </div>
      </div>
    </div>
  );
}
