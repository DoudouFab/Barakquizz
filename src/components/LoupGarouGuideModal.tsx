import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  Moon,
  Pause,
  Play,
  Shield,
  Smartphone,
  Sun,
  Tv,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { LOUP_GAROU_ROLES_META } from '../../shared/partyData';
import type { LoupGarouRoleId } from '../../shared/types';
import { soundEngine } from '../lib/sound';

export type LgGuideTab = 'walkthrough' | 'roles';

interface LoupGarouGuideModalProps {
  open: boolean;
  onClose: () => void;
  initialTab?: LgGuideTab;
  initialRole?: LoupGarouRoleId;
}

type RoleFilterId = 'all' | 'loups' | 'night' | 'passive';

interface DemoStep {
  id: string;
  shortLabel: string;
  phaseLabel: string;
  title: string;
  summary: string;
  soundLabel?: string;
  playSound?: () => void;
  tvEyebrow: string;
  tvTitle: string;
  tvBody: string;
  activePhoneOwner: string;
  activePhoneTitle: string;
  activePhoneBody: string;
  activePhoneAction: string;
  otherPhonesTitle: string;
  otherPhonesBody: string;
  relatedRoles: LoupGarouRoleId[];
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

const NIGHT_ACTIVE_ROLES = new Set<LoupGarouRoleId>([
  'voyante',
  'sorciere',
  'cupidon',
  'salvateur',
  'corbeau',
  'petite_fille',
]);

const DEMO_CAST: Array<{ name: string; roleId: LoupGarouRoleId }> = [
  { name: 'Tonton Marcel', roleId: 'loup' },
  { name: 'Chantal', roleId: 'voyante' },
  { name: 'Doudou', roleId: 'sorciere' },
  { name: 'Kévin', roleId: 'salvateur' },
  { name: 'Josiane', roleId: 'villageois' },
];

const DEMO_STEPS: DemoStep[] = [
  {
    id: 'roles',
    shortLabel: '1. Cartes',
    phaseLabel: 'Mise en place · Yeux ouverts',
    title: 'Chacun regarde son rôle secret en cachette',
    summary:
      'L’animateur lance la table. Sur chaque téléphone, un voile cache la carte : chacun appuie pour lire son rôle discrètement, puis confirme.',
    tvEyebrow: 'Écran central · Distribution',
    tvTitle: 'Regardez votre rôle en cachette sur votre téléphone !',
    tvBody:
      'La TV affiche uniquement qui a validé sa lecture (5/5 prêts), jamais le rôle de personne.',
    activePhoneOwner: 'Chantal (🔮 Madame Irma)',
    activePhoneTitle: 'Voile secret soulevé',
    activePhoneBody:
      '« Tu es Madame Irma d’Outremeuse (Voyante). Chaque nuit, tu découvres le vrai rôle d’un joueur. »',
    activePhoneAction: 'Bouton touché : « J’ai mémorisé mon rôle »',
    otherPhonesTitle: 'Tonton Marcel (🐺 Baraki-Garou)',
    otherPhonesBody:
      'Voit son propre rôle secret (et le prénom de ses éventuels compères Baraki-Garous) puis referme son voile.',
    relatedRoles: ['loup', 'voyante', 'sorciere', 'salvateur', 'villageois'],
  },
  {
    id: 'prep_close',
    shortLabel: '2. Avant 1er Bip',
    phaseLabel: 'Nuit 1 · Lecture yeux ouverts',
    title: 'Annonce du rôle avant le 1er Bip',
    summary:
      'Avant de fermer les yeux, tout le monde lit ensemble sur l’écran central et sur son téléphone quel rôle agira au 2e Bip.',
    tvEyebrow: 'Compte à rebours · 7 s',
    tvTitle: 'À 0 (1er Bip), fermez tous les yeux !',
    tvBody:
      '👀 Lisez bien avant le 1er Bip : au 2e Bip, seul(e) 🔮 Madame Irma (Voyante) ouvrira les yeux et validera sur son téléphone.',
    activePhoneOwner: 'Tous les joueurs (yeux encore ouverts)',
    activePhoneTitle: 'Annonce synchronisée sur chaque téléphone',
    activePhoneBody:
      'Chacun sait à l’avance qui va devoir rouvrir les yeux au 2e Bip. Aucun doute ni hésitation.',
    activePhoneAction: 'Lecture en cours avant le 1er Bip…',
    otherPhonesTitle: 'Écran identique pour toute la table',
    otherPhonesBody:
      'Les écrans restent sombres et identiques pour éviter qu’un voisin devine votre carte.',
    relatedRoles: ['voyante'],
  },
  {
    id: 'bip1',
    shortLabel: '3. 1er Bip',
    phaseLabel: 'Nuit 1 · Yeux fermés',
    title: '1er Bip : Tout le village ferme les yeux',
    summary:
      'Un bip grave retentit. Tout le monde baisse la tête et ferme les yeux pendant 10 secondes dans le silence.',
    soundLabel: 'Écouter le 1er Bip',
    playSound: () => {
      soundEngine.unlock();
      soundEngine.playNightBipClose();
    },
    tvEyebrow: '1er Bip · Silence total',
    tvTitle: '🙈 Tout le monde ferme les yeux !',
    tvBody:
      'L’ambiance s’installe sur l’écran central pendant que les joueurs ferment les yeux jusqu’au 2e Bip.',
    activePhoneOwner: 'Chantal & tous les joueurs',
    activePhoneTitle: 'Garde les yeux fermés jusqu’au bip !',
    activePhoneBody:
      'Personne ne touche son téléphone. L’écran reste sombre sans aucune lumière révélatrice.',
    activePhoneAction: 'En attente du 2e Bip…',
    otherPhonesTitle: 'Téléphones posés ou face vers soi',
    otherPhonesBody: 'Aucun clic ni notification suspecte avant le signal sonore.',
    relatedRoles: ['petite_fille'],
  },
  {
    id: 'bip2',
    shortLabel: '4. 2e Bip',
    phaseLabel: 'Nuit 1 · Validation sur téléphone',
    title: '2e Bip : Seul le rôle appelé agit sur son téléphone',
    summary:
      'Au 2e Bip (ou au cri du loup bourré / coin-coin pour les Baraki-Garous !), seul le joueur appelé ouvre les yeux, valide sur son téléphone, puis referme.',
    soundLabel: 'Écouter le cri des loups (2e Bip)',
    playSound: () => {
      soundEngine.unlock();
      soundEngine.playNightWolfWake();
    },
    tvEyebrow: '2e Bip · Action secrète en cours',
    tvTitle: '🔮 Madame Irma consulte sa boule…',
    tvBody:
      'La TV indique uniquement : « Validation sur le téléphone du rôle appelé… » sans dévoiler qui tape.',
    activePhoneOwner: 'Chantal (🔮 Madame Irma)',
    activePhoneTitle: 'Son téléphone affiche l’action secrète',
    activePhoneBody:
      '1) Chantal choisit « Tonton Marcel » et touche « Consulter ». 2) Elle lit « Tonton Marcel est Baraki-Garou ». 3) Elle confirme « J’ai vu — Refermer les yeux ».',
    activePhoneAction: 'Validation envoyée depuis le téléphone du rôle !',
    otherPhonesTitle: 'Les autres joueurs (yeux fermés)',
    otherPhonesBody:
      'Sur tous les autres téléphones, l’écran reste bloqué sur un fond sombre : impossible de tricher.',
    relatedRoles: ['loup', 'voyante', 'salvateur', 'sorciere', 'corbeau', 'cupidon'],
  },
  {
    id: 'bip3',
    shortLabel: '5. 3e Bip',
    phaseLabel: 'Interlude · Rouvrir les yeux',
    title: '3e Bip : Tout le monde rouvre les yeux et lit le rôle suivant',
    summary:
      'Un double bip aigu annonce que le rôle a fini. Tout le monde rouvre les yeux 5 secondes pour lire quel rôle passera au prochain 2e Bip.',
    soundLabel: 'Écouter le 3e Bip',
    playSound: () => {
      soundEngine.unlock();
      soundEngine.playNightBipReclose();
    },
    tvEyebrow: '3e Bip · Yeux ouverts (5 s)',
    tvTitle: '👀 Rouvrez tous les yeux !',
    tvBody:
      'Lisez le prochain rôle appelé au 2e Bip : « 🐺 Les Baraki-Garous », puis on referme au 1er Bip suivant.',
    activePhoneOwner: 'Toute la table',
    activePhoneTitle: 'Lecture du prochain rôle à agir',
    activePhoneBody:
      'Le rituel enchaîne ainsi proprement chaque rôle actif (Cupidon Nuit 1, Videur, Voyante, Loups, Pharmacien, Corbeau).',
    activePhoneAction: 'Prochain 1er Bip imminent…',
    otherPhonesTitle: 'Astuce anti-triche',
    otherPhonesBody:
      'Rouvrir brièvement entre chaque rôle évite les temps morts et confirme que personne n’est resté coincé.',
    relatedRoles: ['sorciere', 'salvateur', 'corbeau'],
  },
  {
    id: 'dawn',
    shortLabel: '6. Aube',
    phaseLabel: 'Matin à Barakiville',
    title: 'Le jour se lève : verdict de la nuit',
    summary:
      'Après le dernier rôle de la nuit, la musique du réveil sonne. Tout le monde ouvre les yeux pour découvrir ce qui s’est passé cette nuit.',
    soundLabel: 'Écouter le réveil du matin',
    playSound: () => {
      soundEngine.unlock();
      soundEngine.playNightHeavyCueMusic();
    },
    tvEyebrow: 'Place du Village · Aube',
    tvTitle: 'Choc ! Tonton Marcel a tenté Josiane… mais Kévin l’a protégée !',
    tvBody:
      'La TV annonce les victimes (avec leur rôle si l’option est activée), les sauvetages du Videur ou du Pharmacien, et le malus +2 voix éventuel du Corbeau.',
    activePhoneOwner: 'Doudou (🧪 Tonton Pharmacien)',
    activePhoneTitle: 'Résultat de nuit & historique clair',
    activePhoneBody:
      'Chacun voit les survivants, les éliminés et son propre carnet privé de soupçons pour noter ses doutes.',
    activePhoneAction: 'Passage au débat du village',
    otherPhonesTitle: 'Si le Doyen de la Batte (👴) est attaqué',
    otherPhonesBody:
      'Il survit automatiquement à la 1re attaque des loups sans consommer la potion du Pharmacien.',
    relatedRoles: ['ancien', 'salvateur', 'sorciere', 'corbeau'],
  },
  {
    id: 'vote',
    shortLabel: '7. Vote',
    phaseLabel: 'Tribunal du Village · Jour',
    title: 'Débat autour de la table & bulletin sur le téléphone',
    summary:
      'Les survivants débattent à voix haute. Chantal glisse ses indices sans se griller, puis chacun vote secrètement depuis son téléphone.',
    tvEyebrow: 'Vote du village · En cours',
    tvTitle: 'Qui le village envoie-t-il au bûcher ?',
    tvBody:
      'L’écran suit les bulletins déposés (4/5) puis dépouille. En cas d’égalité, un 2e tour départage les ex æquo.',
    activePhoneOwner: 'Tous les survivants',
    activePhoneTitle: 'Bulletin secret (ou Vote blanc)',
    activePhoneBody:
      'Tu touches le prénom d’un suspect ou « Vote blanc ». Si le Garde-Chasse est éliminé, il dégaine aussitôt sur un dernier joueur !',
    activePhoneAction: 'Bulletin confirmé',
    otherPhonesTitle: 'En cas de couple Cupidon (💘)',
    otherPhonesBody:
      'Si l’un des deux amoureux tombe de nuit ou au bûcher, l’autre meurt immédiatement de chagrin.',
    relatedRoles: ['chasseur', 'cupidon', 'corbeau', 'villageois'],
  },
  {
    id: 'win',
    shortLabel: '8. Victoire',
    phaseLabel: 'Fin de partie · Révélation finale',
    title: 'Comment on gagne la partie ?',
    summary:
      'La partie continue nuit après nuit jusqu’à ce qu’un des deux camps remplisse son objectif.',
    soundLabel: 'Écouter la fanfare de victoire',
    playSound: () => {
      soundEngine.unlock();
      soundEngine.playWinner();
    },
    tvEyebrow: 'Podium & Révélation des cartes',
    tvTitle: 'Victoire du Village ou de la Meute !',
    tvBody:
      'Le Village gagne dès que tous les Baraki-Garous sont éliminés. Les Baraki-Garous gagnent dès qu’ils sont au moins aussi nombreux que les villageois restants.',
    activePhoneOwner: 'Tous les joueurs',
    activePhoneTitle: 'Tableau final de tous les rôles secrets',
    activePhoneBody:
      'À la fin, la vérité éclate sur l’écran central et sur chaque téléphone pour débriefer les meilleurs coups de bluff.',
    activePhoneAction: 'Prêt pour une revanche ou un autre jeu !',
    otherPhonesTitle: 'Une seule table partagée',
    otherPhonesBody:
      'Vous pouvez relancer une manche ou basculer sur BarakQuiz, Code Barak, Imposteur… sans déconnecter personne.',
    relatedRoles: ['loup', 'villageois'],
  },
];

export function LoupGarouGuideModal({
  open,
  onClose,
  initialTab = 'walkthrough',
  initialRole = 'loup',
}: LoupGarouGuideModalProps) {
  const [activeTab, setActiveTab] = useState<LgGuideTab>(initialTab);
  const [stepIdx, setStepIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [roleFilter, setRoleFilter] = useState<RoleFilterId>('all');
  const [selectedRole, setSelectedRole] = useState<LoupGarouRoleId>(initialRole);

  useEffect(() => {
    if (!open) {
      setAutoPlay(false);
      return;
    }
    setActiveTab(initialTab);
    setSelectedRole(initialRole);
    setRoleFilter('all');
    if (initialTab === 'walkthrough') {
      setStepIdx(0);
    }
  }, [open, initialTab, initialRole]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !autoPlay || activeTab !== 'walkthrough') return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= DEMO_STEPS.length - 1) {
          setAutoPlay(false);
          return prev;
        }
        return prev + 1;
      });
    }, 5500);
    return () => window.clearInterval(timer);
  }, [open, autoPlay, activeTab]);

  if (!open) return null;

  const currentStep = DEMO_STEPS[stepIdx] ?? DEMO_STEPS[0];
  const filteredRoles = LG_ROLE_ORDER.filter((rid) => {
    if (roleFilter === 'all') return true;
    if (roleFilter === 'loups') return rid === 'loup';
    if (roleFilter === 'night') return NIGHT_ACTIVE_ROLES.has(rid);
    return rid === 'chasseur' || rid === 'ancien' || rid === 'villageois';
  });
  const activeRoleMeta = LOUP_GAROU_ROLES_META[selectedRole] ?? LOUP_GAROU_ROLES_META.loup;

  const inspectRole = (roleId: LoupGarouRoleId) => {
    setAutoPlay(false);
    setRoleFilter('all');
    setSelectedRole(roleId);
    setActiveTab('roles');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lg-guide-modal-title"
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-slate-900 border border-rose-500/40 rounded-3xl p-4 sm:p-6 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <p className="text-xs font-mono font-bold text-rose-400">
              Baraki-Garou · Guide interactif
            </p>
            <h2
              id="lg-guide-modal-title"
              className="font-display text-xl sm:text-2xl font-extrabold text-white"
            >
              {activeTab === 'walkthrough'
                ? 'Partie explicative pas à pas'
                : 'Explication claire des 10 rôles'}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              role="tablist"
              aria-label="Mode du guide Loup-Garou"
              className="inline-flex p-1 rounded-xl bg-slate-950 border border-slate-800 gap-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'walkthrough'}
                onClick={() => setActiveTab('walkthrough')}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap cursor-pointer ${
                  activeTab === 'walkthrough'
                    ? 'bg-rose-500 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Partie explicative
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'roles'}
                onClick={() => {
                  setAutoPlay(false);
                  setActiveTab('roles');
                }}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap cursor-pointer ${
                  activeTab === 'roles'
                    ? 'bg-rose-500 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Les 10 rôles
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="Fermer le guide Loup-Garou"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* TAB 1: INTERACTIVE WALKTHROUGH */}
        {activeTab === 'walkthrough' ? (
          <div className="space-y-4">
            {/* Step timeline */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {DEMO_STEPS.map((step, idx) => {
                const isCurrent = idx === stepIdx;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => {
                      setAutoPlay(false);
                      setStepIdx(idx);
                    }}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      isCurrent
                        ? 'bg-rose-500 border-rose-400 text-white'
                        : idx < stepIdx
                          ? 'bg-slate-950 border-emerald-500/40 text-emerald-300 hover:border-emerald-400'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {step.shortLabel}
                  </button>
                );
              })}
            </div>

            {/* Cast bar (clickable roles) */}
            <div className="rounded-2xl bg-slate-950/75 border border-slate-800 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-400 font-semibold">
                Exemple avec 5 joueurs (clique sur un rôle pour le détailler) :
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {DEMO_CAST.map((c) => {
                  const meta = LOUP_GAROU_ROLES_META[c.roleId];
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => inspectRole(c.roleId)}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold whitespace-nowrap cursor-pointer"
                    >
                      {meta.emoji} {c.name} · {meta.classicName}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Current Step Header + Audio button */}
            <div className="rounded-2xl bg-slate-950 border border-slate-800 p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-mono font-bold text-amber-300">
                    Étape {stepIdx + 1} sur {DEMO_STEPS.length} · {currentStep.phaseLabel}
                  </p>
                  <h3 className="font-display text-lg sm:text-2xl font-extrabold text-white">
                    {currentStep.title}
                  </h3>
                </div>
                {currentStep.playSound && currentStep.soundLabel && (
                  <button
                    type="button"
                    onClick={currentStep.playSound}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/50 text-xs font-bold text-amber-200 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{currentStep.soundLabel}</span>
                  </button>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {currentStep.summary}
              </p>
            </div>

            {/* Dual Preview: TV vs Phones */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
              {/* Left: TV / Main Screen */}
              <div className="rounded-2xl bg-[#0B1120] border border-indigo-500/45 p-4 sm:p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-indigo-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Tv className="w-4 h-4" />
                      <span>Sur l’écran principal (TV / PC)</span>
                    </span>
                    <span className="text-slate-400 font-mono">{currentStep.tvEyebrow}</span>
                  </div>

                  <div className="rounded-2xl bg-slate-900/95 border border-slate-800 p-4 space-y-2.5">
                    <div className="flex items-center gap-2 text-amber-300">
                      {stepIdx >= 5 && stepIdx <= 6 ? (
                        <Sun className="w-5 h-5 shrink-0" />
                      ) : stepIdx === 7 ? (
                        <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
                      ) : (
                        <Moon className="w-5 h-5 shrink-0 text-indigo-300" />
                      )}
                      <p className="font-display text-base sm:text-lg font-extrabold text-white">
                        {currentStep.tvTitle}
                      </p>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                      {currentStep.tvBody}
                    </p>
                  </div>
                </div>

                {currentStep.relatedRoles.length > 0 && (
                  <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-slate-400 mr-1">
                      Rôles concernés :
                    </span>
                    {currentStep.relatedRoles.map((rid) => {
                      const rm = LOUP_GAROU_ROLES_META[rid];
                      return (
                        <button
                          key={rid}
                          type="button"
                          onClick={() => inspectRole(rid)}
                          className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-slate-200 whitespace-nowrap cursor-pointer"
                        >
                          {rm.emoji} {rm.name}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right: Players' Phones */}
              <div className="rounded-2xl bg-slate-950 border border-emerald-500/35 p-4 sm:p-5 flex flex-col justify-between gap-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                  <Smartphone className="w-4 h-4" />
                  <span>Sur les téléphones des joueurs</span>
                </div>

                <div className="space-y-3 flex-1">
                  <div className="rounded-xl bg-slate-900 border border-emerald-500/35 p-3.5 space-y-1.5">
                    <p className="text-[11px] font-mono font-bold text-emerald-300">
                      {currentStep.activePhoneOwner}
                    </p>
                    <p className="text-sm font-bold text-white">
                      {currentStep.activePhoneTitle}
                    </p>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      {currentStep.activePhoneBody}
                    </p>
                    <p className="text-[11px] font-semibold text-amber-300 pt-1">
                      {currentStep.activePhoneAction}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3.5 space-y-1">
                    <p className="text-[11px] font-mono font-bold text-slate-400">
                      {currentStep.otherPhonesTitle}
                    </p>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {currentStep.otherPhonesBody}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Walkthrough Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={stepIdx === 0}
                  onClick={() => {
                    setAutoPlay(false);
                    setStepIdx((i) => Math.max(0, i - 1));
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs sm:text-sm font-bold text-white inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Précédent</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (stepIdx >= DEMO_STEPS.length - 1) {
                      setStepIdx(0);
                    }
                    setAutoPlay((v) => !v);
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs sm:text-sm font-bold text-amber-300 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  {autoPlay ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{autoPlay ? 'Pause' : 'Lecture auto'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAutoPlay(false);
                    setActiveTab('roles');
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs sm:text-sm font-bold text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Users className="w-4 h-4 text-rose-300" />
                  <span>Voir les 10 rôles</span>
                </button>

                {stepIdx < DEMO_STEPS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setAutoPlay(false);
                      setStepIdx((i) => Math.min(DEMO_STEPS.length - 1, i + 1));
                    }}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <span>Étape suivante</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-extrabold whitespace-nowrap cursor-pointer"
                  >
                    C’est clair, on joue !
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* TAB 2: CLEAR ROLE-BY-ROLE EXPLANATIONS */
          <div className="space-y-4">
            {/* Filter bar */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800">
                {(
                  [
                    { id: 'all', label: 'Tous les rôles (10)' },
                    { id: 'loups', label: 'Loups (1)' },
                    { id: 'night', label: 'Pouvoirs de nuit (6)' },
                    { id: 'passive', label: 'Jour & Passifs (3)' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setRoleFilter(f.id);
                      const nextList = LG_ROLE_ORDER.filter((rid) => {
                        if (f.id === 'all') return true;
                        if (f.id === 'loups') return rid === 'loup';
                        if (f.id === 'night') return NIGHT_ACTIVE_ROLES.has(rid);
                        return rid === 'chasseur' || rid === 'ancien' || rid === 'villageois';
                      });
                      if (!nextList.includes(selectedRole) && nextList.length > 0) {
                        setSelectedRole(nextList[0]);
                      }
                    }}
                    className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                      roleFilter === f.id
                        ? 'bg-rose-500 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('walkthrough')}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-amber-300 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Voir la partie explicative</span>
              </button>
            </div>

            {/* Detailed Spotlight Card for the Selected Role */}
            <div className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${activeRoleMeta.accentClass}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs text-slate-200/90">
                    {activeRoleMeta.campLabel} · {activeRoleMeta.whenActive}
                  </p>
                  <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white">
                    {activeRoleMeta.emoji} {activeRoleMeta.name}{' '}
                    <span className="text-sm font-normal text-slate-300">
                      ({activeRoleMeta.classicName})
                    </span>
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs sm:text-sm">
                <div className="rounded-xl bg-slate-950/70 border border-white/10 p-3.5 space-y-1">
                  <p className="font-bold text-white inline-flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-amber-300" />
                    <span>Son pouvoir</span>
                  </p>
                  <p className="text-slate-200 leading-relaxed">{activeRoleMeta.description}</p>
                </div>

                <div className="rounded-xl bg-slate-950/70 border border-white/10 p-3.5 space-y-1">
                  <p className="font-bold text-white inline-flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Sur ton téléphone</span>
                  </p>
                  <p className="text-slate-200 leading-relaxed">{activeRoleMeta.phoneAction}</p>
                </div>

                <div className="rounded-xl bg-slate-950/70 border border-white/10 p-3.5 space-y-1">
                  <p className="font-bold text-white inline-flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-sky-300" />
                    <span>Conseil pour gagner</span>
                  </p>
                  <p className="text-slate-200 leading-relaxed">{activeRoleMeta.winTip}</p>
                </div>
              </div>
            </div>

            {/* All Matching Roles Grid (click any card to inspect details above) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredRoles.map((rid) => {
                const role = LOUP_GAROU_ROLES_META[rid];
                const isSelected = rid === selectedRole;
                return (
                  <button
                    key={rid}
                    type="button"
                    onClick={() => setSelectedRole(rid)}
                    className={`rounded-2xl border p-3.5 text-left space-y-1.5 transition-colors cursor-pointer ${
                      isSelected
                        ? `${role.accentClass} ring-2 ring-white/40`
                        : 'bg-slate-950/80 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display text-sm sm:text-base font-extrabold text-white">
                        {role.emoji} {role.name}{' '}
                        <span className="text-xs font-normal text-slate-400">
                          ({role.classicName})
                        </span>
                      </p>
                      <Eye
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? 'text-white' : 'text-slate-500'
                        }`}
                      />
                    </div>
                    <p className="text-[11px] font-semibold text-amber-200/90">
                      {role.camp === 'loups' ? 'Camp des Loups' : 'Camp du Village'} · {role.whenActive}
                    </p>
                    <p className="text-xs text-slate-300 leading-snug">{role.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
