import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Pause,
  Play,
  Shield,
  Skull,
  Smartphone,
  Sparkles,
  Tv,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { soundEngine } from '../lib/sound';

export type CbGuideTab = 'walkthrough' | 'roles';

interface CodeBarakGuideModalProps {
  open: boolean;
  onClose: () => void;
  initialTab?: CbGuideTab;
}

type SampleColor = 'red' | 'blue' | 'neutral' | 'assassin';

interface SampleCard {
  word: string;
  color: SampleColor;
}

const SAMPLE_BOARD: SampleCard[] = [
  { word: 'CORNET', color: 'red' },
  { word: 'MEUSE', color: 'blue' },
  { word: 'SAUCE', color: 'red' },
  { word: 'BOULET', color: 'neutral' },
  { word: 'CHOUFFE', color: 'blue' },
  { word: 'FRICADELLE', color: 'red' },
  { word: 'PEKET', color: 'assassin' },
  { word: 'CARRÉ', color: 'blue' },
  { word: 'GILLE', color: 'neutral' },
];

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
  tvClue?: { word: string; count: number; team: 'red' | 'blue'; remainingGuesses: number };
  tvScores: { red: number; blue: number };
  revealedIndices: number[];
  showSpyKeyByDefault: boolean;
  activePhoneOwner: string;
  activePhoneTitle: string;
  activePhoneBody: string;
  activePhoneAction: string;
  otherPhonesTitle: string;
  otherPhonesBody: string;
}

const DEMO_CAST: Array<{ name: string; team: 'red' | 'blue'; role: 'spymaster' | 'agent' }> = [
  { name: 'Chantal', team: 'red', role: 'spymaster' },
  { name: 'Kévin', team: 'red', role: 'agent' },
  { name: 'Josiane', team: 'red', role: 'agent' },
  { name: 'Tonton Marcel', team: 'blue', role: 'spymaster' },
  { name: 'Doudou', team: 'blue', role: 'agent' },
];

const DEMO_STEPS: DemoStep[] = [
  {
    id: 'teams',
    shortLabel: '1. Équipes',
    phaseLabel: 'Salon · Répartition des camps',
    title: 'Deux équipes et un Maître-Espion par camp',
    summary:
      'La table se divise en Rouge vs Bleue. Dans chaque camp, 1 joueur est nommé Maître-Espion (🕶️) et les autres jouent Agents de terrain (🕵️).',
    tvEyebrow: 'Écran principal · 25 mots posés',
    tvTitle: 'Tout le monde voit les mêmes mots neutres sur la TV',
    tvScores: { red: 9, blue: 8 },
    revealedIndices: [],
    showSpyKeyByDefault: false,
    activePhoneOwner: 'Chantal (🔴 Maître-Espion Rouge)',
    activePhoneTitle: 'Rôle secret activé sur son téléphone',
    activePhoneBody:
      'Chantal voit le bouton « Afficher ma clé secrète ». Elle garde son écran caché des autres joueurs !',
    activePhoneAction: 'Règle clé : les Agents ne doivent jamais voir sa grille colorée',
    otherPhonesTitle: 'Kévin & Josiane (🔴 Agents Rouges)',
    otherPhonesBody:
      'Leurs téléphones n’affichent aucune couleur cachée : uniquement les 25 mots blancs à discuter ensemble.',
  },
  {
    id: 'spy_key',
    shortLabel: '2. Clé Secrète',
    phaseLabel: 'Tour Rouge · Réflexion du Maître-Espion',
    title: 'Le Maître-Espion consulte sa carte secrète et prépare 1 mot + chiffre',
    summary:
      'Chantal soulève son voile anti-triche : elle repère les mots Rouges à faire deviner (CORNET, SAUCE, FRICADELLE) tout en évitant le mot noir 💀 PEKET (l’Assassin).',
    soundLabel: 'Tester son d’indice',
    playSound: () => {
      soundEngine.unlock();
      soundEngine.playQuestionStart();
    },
    tvEyebrow: 'Écran principal · Phase Indice',
    tvTitle: 'Le Maître-Espion Rouge prépare son indice sur son téléphone…',
    tvScores: { red: 9, blue: 8 },
    revealedIndices: [],
    showSpyKeyByDefault: true,
    activePhoneOwner: 'Chantal (🔴 Maître-Espion Rouge)',
    activePhoneTitle: 'Formulaire d’indice · 1 mot + nombre',
    activePhoneBody:
      'Elle tape « FRITERIE » et choisit « 3 » pour relier CORNET, SAUCE et FRICADELLE d’un seul coup.',
    activePhoneAction: 'Envoi : FRITERIE · 3 (interdit de dire un mot de la grille !)',
    otherPhonesTitle: 'Agents Rouges & Équipe Bleue',
    otherPhonesBody:
      'Tous attendent que l’indice apparaisse sur la TV et sur les téléphones. Aucun indice oral ni geste autorisé.',
  },
  {
    id: 'agents_discuss',
    shortLabel: '3. Agents (N+1)',
    phaseLabel: 'Tour Rouge · Débat & 1re touche',
    title: 'Les Agents discutent à voix haute et touchent les bons mots',
    summary:
      'L’indice FRITERIE · 3 s’affiche partout. Les Agents Rouges ont droit à 3 essais + 1 essai bonus (soit 4 max). Kévin touche CORNET puis SAUCE : bingo, +2 cartes trouvées !',
    soundLabel: 'Tester son bonne carte',
    playSound: () => {
      soundEngine.unlock();
      soundEngine.playCorrect();
    },
    tvEyebrow: 'Écran principal · Essais en cours',
    tvTitle: 'FRITERIE · 3 → 2 cartes Rouges déjà révélées !',
    tvClue: { word: 'FRITERIE', count: 3, team: 'red', remainingGuesses: 2 },
    tvScores: { red: 7, blue: 8 },
    revealedIndices: [0, 2],
    showSpyKeyByDefault: true,
    activePhoneOwner: 'Kévin & Josiane (🔴 Agents Rouges)',
    activePhoneTitle: 'Grille interactive sur téléphone d’Agent',
    activePhoneBody:
      'Ils débattent ensemble devant la TV (« Fricadelle sûr ! Boulet peut-être pas, c’est piège… ») puis Kévin touche FRICADELLE.',
    activePhoneAction: 'Carte touchée : CORNET (🔴) · SAUCE (🔴) · encore 2 essais',
    otherPhonesTitle: 'Chantal (🔴 Maître-Espion)',
    otherPhonesBody:
      'Reste totalement silencieuse et garde le visage neutre pour ne pas trahir les autres cartes !',
  },
  {
    id: 'neutral_stop',
    shortLabel: '4. Carte Neutre',
    phaseLabel: 'Erreur sans danger · Fin du tour',
    title: 'Toucher un Neutre ou l’équipe adverse stoppe immédiatement le tour',
    summary:
      'Après FRICADELLE (🔴 juste !), Josiane tente BOULET au lieu de s’arrêter : c’est un Témoin Neutre (beige). La carte se retourne et la main passe aussitôt aux Bleus.',
    soundLabel: 'Tester son tour terminé',
    playSound: () => {
      soundEngine.unlock();
      soundEngine.playTick(true);
    },
    tvEyebrow: 'Écran principal · Changement de camp',
    tvTitle: 'BOULET était Neutre · Tour de l’équipe Bleue !',
    tvScores: { red: 6, blue: 8 },
    revealedIndices: [0, 2, 3, 5],
    showSpyKeyByDefault: true,
    activePhoneOwner: 'Tonton Marcel (🔵 Maître-Espion Bleu)',
    activePhoneTitle: 'C’est au tour des Bleus !',
    activePhoneBody:
      'Tonton Marcel regarde sa clé secrète et prépare un indice pour MEUSE, CHOUFFE et CARRÉ (par exemple SOIRÉE · 3 ou BIÈRE · 2).',
    activePhoneAction: 'Astuce : mieux vaut cliquer « Fin du tour » que risquer l’erreur',
    otherPhonesTitle: 'Doudou (🔵 Agent Bleu)',
    otherPhonesBody:
      'Si les Rouges avaient touché une carte Bleue par erreur, cela aurait offert un point gratuit aux Bleus !',
  },
  {
    id: 'assassin',
    shortLabel: '5. L’Assassin 💀',
    phaseLabel: 'Carte fatale · Attention danger',
    title: 'La carte noire 💀 Assassin fait perdre la manche instantanément',
    summary:
      'Une seule carte sur 25 est noire (ici PEKET 💀). Si une équipe la touche par mégarde, l’autre équipe remporte la partie sur-le-champ !',
    soundLabel: 'Tester son Assassin',
    playSound: () => {
      soundEngine.unlock();
      soundEngine.playLoser();
    },
    tvEyebrow: 'Écran principal · Alerte carte noire',
    tvTitle: '💀 PEKET était l’Assassin — Défaite immédiate !',
    tvScores: { red: 6, blue: 8 },
    revealedIndices: [0, 2, 3, 5, 6],
    showSpyKeyByDefault: true,
    activePhoneOwner: 'Tous les joueurs (Révélation complète)',
    activePhoneTitle: 'Grille entièrement dévoilée au Podium',
    activePhoneBody:
      'La TV révèle toutes les couleurs cachées des 25 cartes pour commenter les pièges et les indices ratés.',
    activePhoneAction: 'Option : indice « 0 » autorisé pour écarter un mot dangereux',
    otherPhonesTitle: 'Maître-Espion malin',
    otherPhonesBody:
      'Avec l’indice « ALCOOL · 0 », un Maître-Espion prévient qu’aucune de ses cartes n’est liée à ce mot (essais illimités pour rattraper du retard).',
  },
  {
    id: 'victory',
    shortLabel: '6. Victoire',
    phaseLabel: 'Podium · Fin de manche',
    title: 'Première équipe à 0 carte restante gagne (et on relance en 1 clic)',
    summary:
      'Dès que Rouge ou Bleu révèle toutes ses cartes (compteur à 0), l’équipe gagne. Au Podium, chacun peut changer de camp ou passer Maître-Espion avant la grille suivante.',
    soundLabel: 'Tester son victoire',
    playSound: () => {
      soundEngine.unlock();
      soundEngine.playWinner();
    },
    tvEyebrow: 'Écran principal · Podium Code Barak',
    tvTitle: '🏆 Toutes les cartes Bleues trouvées : Victoire Bleue !',
    tvScores: { red: 4, blue: 0 },
    revealedIndices: [0, 1, 2, 3, 4, 5, 7],
    showSpyKeyByDefault: true,
    activePhoneOwner: 'Sur tous les téléphones',
    activePhoneTitle: 'Boutons « Changer d’équipe » & « Devenir Maître-Espion »',
    activePhoneBody:
      'Chacun peut intervertir les rôles sans quitter le salon. L’hôte appuie sur « Nouvelle grille 5×5 » pour rejouer.',
    activePhoneAction: 'Nouvelle grille générée en 1 seconde avec 25 nouveaux mots',
    otherPhonesTitle: 'Écran TV & Mode salon',
    otherPhonesBody:
      'Parfait sur grande TV avec l’option « Projeter TV » pour que toute la tablée lise la grille de loin.',
  },
];

function getMiniCardClasses(color: SampleColor | null, revealed: boolean): string {
  if (!color) {
    return 'bg-slate-900 border-slate-700 text-slate-100';
  }
  if (color === 'red') {
    return revealed
      ? 'bg-rose-600 border-rose-300 text-white'
      : 'bg-rose-950/75 border-rose-400/70 text-rose-100';
  }
  if (color === 'blue') {
    return revealed
      ? 'bg-sky-500 border-sky-200 text-slate-950'
      : 'bg-sky-950/75 border-sky-400/70 text-sky-100';
  }
  if (color === 'neutral') {
    return revealed
      ? 'bg-amber-200 border-amber-100 text-slate-950'
      : 'bg-amber-950/50 border-amber-300/40 text-amber-100';
  }
  return revealed
    ? 'bg-slate-950 border-rose-500 text-rose-300'
    : 'bg-black border-slate-500 text-rose-200';
}

export function CodeBarakGuideModal({
  open,
  onClose,
  initialTab = 'walkthrough',
}: CodeBarakGuideModalProps) {
  const [activeTab, setActiveTab] = useState<CbGuideTab>(initialTab);
  const [stepIndex, setStepIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [previewSpyKey, setPreviewSpyKey] = useState(true);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    } else {
      setAutoPlay(false);
    }
  }, [open, initialTab]);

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
    const id = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= DEMO_STEPS.length - 1) {
          setAutoPlay(false);
          return prev;
        }
        return prev + 1;
      });
    }, 5200);
    return () => window.clearInterval(id);
  }, [open, autoPlay, activeTab]);

  const step = DEMO_STEPS[stepIndex] ?? DEMO_STEPS[0];

  useEffect(() => {
    setPreviewSpyKey(step.showSpyKeyByDefault);
  }, [step.id, step.showSpyKeyByDefault]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cb-guide-title"
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-slate-900 border border-sky-500/40 rounded-3xl p-4 sm:p-6 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <p className="text-xs font-mono font-bold text-sky-300">
              Guide complet &amp; Démo interactive · Code Barak
            </p>
            <h2
              id="cb-guide-title"
              className="font-display text-xl sm:text-2xl font-extrabold text-white"
            >
              🕵️ Comment se joue une manche de Code Barak ?
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
            aria-label="Fermer la démo Code Barak"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2 Tabs: Partie explicative / Rôles & Cartes */}
        <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-950 border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('walkthrough')}
            className={`min-h-[42px] px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'walkthrough'
                ? 'bg-sky-400 text-slate-950'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Play className="w-4 h-4" />
            <span>Partie explicative</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('roles')}
            className={`min-h-[42px] px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'roles'
                ? 'bg-sky-400 text-slate-950'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Rôles, Cartes &amp; Règles</span>
          </button>
        </div>

        {activeTab === 'walkthrough' ? (
          <div className="space-y-4">
            {/* Demo Cast Bar */}
            <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-300 inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-sky-300" />
                  <span>Exemple de table (5 joueurs · Rouge vs Bleue)</span>
                </span>
                <span className="text-[11px] text-slate-400">
                  🕶️ Maître-Espion · 🕵️ Agent de terrain
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {DEMO_CAST.map((member) => {
                  const isRed = member.team === 'red';
                  return (
                    <div
                      key={member.name}
                      className={`rounded-xl border px-2.5 py-2 text-left ${
                        isRed
                          ? 'bg-rose-950/35 border-rose-500/40'
                          : 'bg-sky-950/35 border-sky-500/40'
                      }`}
                    >
                      <p className="text-xs font-extrabold text-white truncate">
                        {member.role === 'spymaster' ? '🕶️' : '🕵️'} {member.name}
                      </p>
                      <p
                        className={`text-[11px] font-semibold truncate ${
                          isRed ? 'text-rose-200' : 'text-sky-200'
                        }`}
                      >
                        {isRed ? 'Rouge' : 'Bleu'} ·{' '}
                        {member.role === 'spymaster' ? 'Maître-Espion' : 'Agent'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step Selector Timeline */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {DEMO_STEPS.map((s, idx) => {
                const isCurrent = idx === stepIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setAutoPlay(false);
                      setStepIndex(idx);
                    }}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                      isCurrent
                        ? 'bg-sky-400 border-sky-300 text-slate-950'
                        : idx < stepIndex
                          ? 'bg-slate-800/80 border-slate-700 text-slate-200 hover:border-slate-500'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {s.shortLabel}
                  </button>
                );
              })}
            </div>

            {/* Active Step Explanation Card */}
            <div className="rounded-2xl bg-slate-950/90 border border-sky-500/35 p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1 flex-1 min-w-[220px]">
                  <p className="text-xs font-mono font-bold text-amber-300">
                    Étape {stepIndex + 1} / {DEMO_STEPS.length} · {step.phaseLabel}
                  </p>
                  <h3 className="font-display text-lg sm:text-xl font-extrabold text-white">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {step.summary}
                  </p>
                </div>

                {step.playSound && step.soundLabel && (
                  <button
                    type="button"
                    onClick={step.playSound}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{step.soundLabel}</span>
                  </button>
                )}
              </div>

              {/* Dual Preview: TV vs Telephones with Live Sample Mini-Grids */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {/* TV Screen */}
                <div className="rounded-2xl bg-slate-900 border border-sky-500/30 p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
                      <Tv className="w-4 h-4 shrink-0" />
                      <span>Écran principal (TV / PC)</span>
                    </div>
                    <div className="font-mono text-xs font-bold tabular-nums flex items-center gap-2">
                      <span className="text-rose-300">🔴 {step.tvScores.red}</span>
                      <span className="text-sky-300">🔵 {step.tvScores.blue}</span>
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-mono text-slate-400">{step.tvEyebrow}</p>
                    <p className="font-display text-sm sm:text-base font-extrabold text-white mt-0.5">
                      {step.tvTitle}
                    </p>
                  </div>

                  {step.tvClue && (
                    <div className="rounded-xl bg-rose-950/40 border border-rose-500/40 px-3 py-2 flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-black text-white tracking-wide">
                        {step.tvClue.word} ·{' '}
                        <span className="font-mono text-amber-300">{step.tvClue.count}</span>
                      </span>
                      <span className="font-mono text-[11px] font-bold text-rose-200">
                        Encore {step.tvClue.remainingGuesses} essai(s)
                      </span>
                    </div>
                  )}

                  {/* Mini 3x3 TV Board */}
                  <div className="grid grid-cols-3 gap-1.5">
                    {SAMPLE_BOARD.map((card, idx) => {
                      const isRevealed = step.revealedIndices.includes(idx);
                      const tvColor =
                        isRevealed || step.id === 'victory' ? card.color : null;
                      return (
                        <div
                          key={`tv-${card.word}`}
                          className={`min-h-[42px] rounded-lg border px-1.5 py-1 flex items-center justify-center text-center ${getMiniCardClasses(
                            tvColor,
                            isRevealed || step.id === 'victory'
                          )}`}
                        >
                          <span className="font-display text-[11px] font-extrabold leading-tight">
                            {card.word}
                            {tvColor === 'assassin' ? ' 💀' : ''}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Phones Screen */}
                <div className="rounded-2xl bg-slate-900 border border-emerald-500/30 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                      <Smartphone className="w-4 h-4 shrink-0" />
                      <span>Téléphones des joueurs</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewSpyKey((v) => !v)}
                      className="min-h-[30px] px-2.5 py-1 rounded-lg bg-slate-950 border border-amber-400/50 text-[11px] font-bold text-amber-300 inline-flex items-center gap-1 cursor-pointer"
                    >
                      {previewSpyKey ? (
                        <>
                          <EyeOff className="w-3 h-3" />
                          <span>Masquer clé Espion</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3 h-3" />
                          <span>Voir clé Espion</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Mini Spymaster Keycard Preview */}
                  <div className="grid grid-cols-3 gap-1.5">
                    {SAMPLE_BOARD.map((card, idx) => {
                      const isRevealed = step.revealedIndices.includes(idx);
                      const phoneColor = isRevealed
                        ? card.color
                        : previewSpyKey
                          ? card.color
                          : null;
                      return (
                        <div
                          key={`phone-${card.word}`}
                          className={`min-h-[34px] rounded-lg border px-1.5 py-1 flex items-center justify-center text-center ${getMiniCardClasses(
                            phoneColor,
                            isRevealed
                          )}`}
                        >
                          <span className="font-display text-[10px] font-extrabold leading-tight">
                            {card.word}
                            {phoneColor === 'assassin' ? ' 💀' : ''}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="rounded-xl bg-slate-950/90 border border-emerald-500/35 p-2.5 space-y-1">
                    <p className="text-[11px] font-mono font-bold text-emerald-300">
                      {step.activePhoneOwner}
                    </p>
                    <p className="text-xs font-extrabold text-white">{step.activePhoneTitle}</p>
                    <p className="text-xs text-slate-200 leading-snug">{step.activePhoneBody}</p>
                    <p className="text-[11px] font-semibold text-amber-300 pt-0.5">
                      {step.activePhoneAction}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-2.5 space-y-0.5">
                    <p className="text-[11px] font-bold text-slate-300">
                      {step.otherPhonesTitle}
                    </p>
                    <p className="text-[11px] text-slate-400 leading-snug">
                      {step.otherPhonesBody}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Playback Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAutoPlay(false);
                    setStepIndex((prev) => Math.max(0, prev - 1));
                  }}
                  disabled={stepIndex === 0}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Précédent</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    if (stepIndex >= DEMO_STEPS.length - 1) {
                      setStepIndex(0);
                      setAutoPlay(true);
                    } else {
                      setAutoPlay((v) => !v);
                    }
                  }}
                  className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                    autoPlay
                      ? 'bg-amber-400 border-amber-300 text-slate-950'
                      : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-amber-300'
                  }`}
                >
                  {autoPlay ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{autoPlay ? 'Pause' : 'Lecture auto'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAutoPlay(false);
                    setStepIndex((prev) => Math.min(DEMO_STEPS.length - 1, prev + 1));
                  }}
                  disabled={stepIndex >= DEMO_STEPS.length - 1}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:opacity-40 text-xs font-extrabold text-slate-950 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Étape suivante</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('roles')}
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-sky-300 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>Voir Rôles &amp; Règles des cartes</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* The 2 Roles */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-2xl bg-amber-950/30 border border-amber-400/50 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-extrabold text-white">
                    🕶️ Le Maître-Espion
                  </h3>
                  <span className="text-[11px] font-mono font-bold text-amber-300">
                    1 par équipe
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  Lui seul connaît les couleurs cachées des 25 mots grâce au bouton secret sur son téléphone. À son tour, il donne <strong className="text-white">1 seul mot-indice + un chiffre</strong> pour relier plusieurs mots de sa couleur.
                </p>
                <div className="rounded-xl bg-slate-950/75 border border-white/10 p-3 text-xs space-y-1">
                  <p className="font-bold text-amber-200">Interdictions strictes :</p>
                  <p className="text-slate-300">
                    Pas de mot déjà écrit sur la grille, pas de mot de la même famille (ex. « FRITERIE » interdit si « FRITE » est sur la table), aucun mime ni commentaire pendant le vote !
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-sky-950/30 border border-sky-400/50 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-extrabold text-white">
                    🕵️ L’Agent de terrain
                  </h3>
                  <span className="text-[11px] font-mono font-bold text-sky-300">
                    Reste de l’équipe
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  Ne voit pas les couleurs cachées. Dès que son Maître-Espion envoie l’indice, toute l’équipe débat à voix haute puis un Agent touche les cartes choisies directement sur son téléphone.
                </p>
                <div className="rounded-xl bg-slate-950/75 border border-white/10 p-3 text-xs space-y-1">
                  <p className="font-bold text-sky-200">Essai bonus N + 1 :</p>
                  <p className="text-slate-300">
                    Si ton Maître-Espion donne <strong className="text-white">2</strong>, vous avez jusqu’à <strong className="text-white">3 essais</strong> (pratique pour rattraper un mot raté au tour d’avant !). Appuie sur « Fin du tour » dès que tu veux sécuriser.
                  </p>
                </div>
              </div>
            </div>

            {/* The 4 Card Colors on the 5x5 Board */}
            <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-300" />
                <h3 className="font-display text-base font-bold text-white">
                  Répartition des 25 cartes sur la grille 5×5
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                <div className="rounded-xl bg-rose-950/45 border border-rose-500/50 p-3 space-y-1">
                  <p className="font-display font-extrabold text-rose-200">
                    🔴 Cartes Rouges (8 ou 9)
                  </p>
                  <p className="text-slate-200 leading-snug">
                    L’équipe qui commence a 9 mots à trouver, l’autre en a 8. Bonne carte = vous continuez à deviner !
                  </p>
                </div>

                <div className="rounded-xl bg-sky-950/45 border border-sky-500/50 p-3 space-y-1">
                  <p className="font-display font-extrabold text-sky-200">
                    🔵 Cartes Bleues (8 ou 9)
                  </p>
                  <p className="text-slate-200 leading-snug">
                    Toucher la couleur adverse offre immédiatement ce point à l’adversaire et met fin à votre tour.
                  </p>
                </div>

                <div className="rounded-xl bg-amber-950/40 border border-amber-300/45 p-3 space-y-1">
                  <p className="font-display font-extrabold text-amber-200">
                    🟨 7 Témoins Neutres
                  </p>
                  <p className="text-slate-200 leading-snug">
                    Personne ne marque de point, mais le tour s’arrête net et la main passe à l’autre camp.
                  </p>
                </div>

                <div className="rounded-xl bg-black border border-rose-500/70 p-3 space-y-1">
                  <p className="font-display font-extrabold text-rose-300 inline-flex items-center gap-1">
                    <Skull className="w-3.5 h-3.5" />
                    <span>1 Assassin 💀</span>
                  </p>
                  <p className="text-slate-200 leading-snug">
                    Carte noire fatale ! L’équipe qui la touche perd immédiatement la manche, quel que soit le score.
                  </p>
                </div>
              </div>
            </div>

            {/* Special Rules & Winning */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-4 space-y-1.5">
                <p className="font-display text-sm font-bold text-white inline-flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-amber-300" />
                  <span>L’astuce de l’indice « 0 » (si activé)</span>
                </p>
                <p className="text-slate-300 leading-relaxed">
                  Envoyer <strong className="text-white">MOT · 0</strong> signifie qu’aucune de tes cartes ne correspond à ce mot (utile pour éloigner tes Agents d’un gros piège comme l’Assassin) et débloque un nombre d’essais illimité ce tour-ci !
                </p>
              </div>

              <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-4 space-y-1.5">
                <p className="font-display text-sm font-bold text-white inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Comment gagner rapidement ?</span>
                </p>
                <p className="text-slate-300 leading-relaxed">
                  Soyez la première équipe à révéler toutes vos cartes (compteur à 0) — ou poussez subtilement les adversaires vers les neutres et l’Assassin sans jamais leur donner d’indice gratuit !
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setActiveTab('walkthrough')}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>Lancer la partie explicative</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
