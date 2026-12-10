import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  ListChecks,
  Minus,
  X,
} from 'lucide-react';
import {
  CATEGORIES_META,
  type PlayerAnswerRecord,
  type PodiumQuestionRecap,
} from '../../shared/types';
import { SPECIAL_ROUND_LABELS } from '../../shared/specialRounds';
import { ANSWER_THEMES } from './AnswerPads';

interface PodiumReviewSectionProps {
  questions: PodiumQuestionRecap[];
  answerHistory?: PlayerAnswerRecord[];
  isHostView?: boolean;
}

export function PodiumReviewSection({
  questions,
  answerHistory,
  isHostView = false,
}: PodiumReviewSectionProps) {
  const [listOpen, setListOpen] = useState(false);
  const [expandedIndices, setExpandedIndices] = useState<Set<number>>(new Set());

  if (!questions || questions.length === 0) return null;

  const historyByIdx = new Map<number, PlayerAnswerRecord>();
  if (answerHistory) {
    for (const rec of answerHistory) {
      historyByIdx.set(rec.questionIndex, rec);
    }
  }

  const hasPersonalHistory = Boolean(answerHistory && answerHistory.length > 0);
  const correctCount = hasPersonalHistory
    ? questions.filter((q) => historyByIdx.get(q.index)?.correct === true).length
    : 0;

  const toggleQuestion = (qIndex: number) => {
    setExpandedIndices((prev) => {
      const next = new Set(prev);
      if (next.has(qIndex)) {
        next.delete(qIndex);
      } else {
        next.add(qIndex);
      }
      return next;
    });
  };

  const allExpanded =
    questions.length > 0 && expandedIndices.size === questions.length;

  const toggleExpandAll = () => {
    if (allExpanded) {
      setExpandedIndices(new Set());
    } else {
      setExpandedIndices(new Set(questions.map((q) => q.index)));
    }
  };

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <button
        type="button"
        onClick={() => setListOpen((prev) => !prev)}
        className="w-full px-4 sm:px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-800/50 transition-colors cursor-pointer"
        aria-expanded={listOpen}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/40 text-amber-400 flex items-center justify-center shrink-0">
            <ListChecks className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="font-display text-base sm:text-lg font-extrabold text-white truncate">
              {isHostView
                ? `Questions & bonnes réponses (${questions.length})`
                : `Mes réponses & bonnes réponses (${questions.length})`}
            </p>
            <p className="text-xs text-slate-400 truncate">
              {hasPersonalHistory
                ? `${correctCount}/${questions.length} bonne${correctCount > 1 ? 's' : ''} réponse${correctCount > 1 ? 's' : ''} · Clique pour consulter chaque question`
                : 'Clique pour voir toutes les questions et les bonnes réponses'}
            </p>
          </div>
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 shrink-0">
          <span className="hidden sm:inline">{listOpen ? 'Masquer' : 'Afficher'}</span>
          {listOpen ? (
            <ChevronUp className="w-5 h-5" />
          ) : (
            <ChevronDown className="w-5 h-5" />
          )}
        </div>
      </button>

      {listOpen && (
        <div className="border-t border-slate-800 p-3 sm:p-4 space-y-2.5 bg-slate-950/50">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-xs text-slate-400">
              Clique sur une question pour voir {hasPersonalHistory ? 'ta réponse et ' : ''}la bonne réponse
            </span>
            <button
              type="button"
              onClick={toggleExpandAll}
              className="text-xs font-bold text-amber-300 hover:text-amber-200 cursor-pointer shrink-0"
            >
              {allExpanded ? 'Tout replier' : 'Tout déplier'}
            </button>
          </div>

          {questions.map((q) => {
            const rec = historyByIdx.get(q.index);
            const isExpanded = expandedIndices.has(q.index);
            const catMeta = CATEGORIES_META.find((c) => c.id === q.category);
            const myChoice = rec?.answerIndex ?? null;
            const isCorrect = rec?.correct === true;
            const isWrong = rec?.correct === false;
            const isPassed = rec?.passed === true;

            return (
              <div
                key={`${q.id}-${q.index}`}
                className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleQuestion(q.index)}
                  className="w-full px-3.5 py-3 text-left flex items-start justify-between gap-3 hover:bg-slate-800/40 transition-colors cursor-pointer"
                  aria-expanded={isExpanded}
                >
                  <div className="min-w-0 space-y-1 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-mono font-bold text-amber-400 tabular-nums">
                        Q{q.index + 1}
                      </span>
                      <span className="text-slate-400 truncate">
                        {catMeta?.shortLabel ?? 'Question privée'}
                      </span>
                      {q.specialRound && q.specialRound !== 'normal' && SPECIAL_ROUND_LABELS[q.specialRound] && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-400/15 text-amber-300 font-semibold">
                          {SPECIAL_ROUND_LABELS[q.specialRound]}
                        </span>
                      )}
                      {hasPersonalHistory && rec && (
                        <span
                          className={`inline-flex items-center gap-1 font-bold tabular-nums ${
                            isCorrect
                              ? 'text-emerald-400'
                              : isWrong
                                ? 'text-rose-400'
                                : isPassed
                                  ? 'text-amber-300'
                                  : 'text-slate-400'
                          }`}
                        >
                          {isCorrect ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>
                                Correct (
                                {rec.pointsEarned >= 0
                                  ? `+${rec.pointsEarned.toLocaleString('fr-FR')}`
                                  : rec.pointsEarned.toLocaleString('fr-FR')}{' '}
                                pts)
                              </span>
                            </>
                          ) : isWrong ? (
                            <>
                              <X className="w-3.5 h-3.5" />
                              <span>
                                Raté ({rec.pointsEarned.toLocaleString('fr-FR')} pts)
                              </span>
                            </>
                          ) : isPassed ? (
                            <>
                              <Minus className="w-3.5 h-3.5" />
                              <span>
                                Passée ({rec.pointsEarned.toLocaleString('fr-FR')} pts)
                              </span>
                            </>
                          ) : (
                            <>
                              <HelpCircle className="w-3.5 h-3.5" />
                              <span>
                                Non répondu (
                                {rec.pointsEarned !== 0
                                  ? `${rec.pointsEarned.toLocaleString('fr-FR')} pts`
                                  : '0 pt'}
                                )
                              </span>
                            </>
                          )}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-white leading-snug">
                      {q.prompt}
                    </p>
                  </div>

                  <span className="text-slate-400 pt-1 shrink-0">
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </span>
                </button>

                {isExpanded && (
                  <div className="border-t border-slate-800/80 px-3.5 py-3 space-y-2.5 bg-slate-950/60">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(q.options ?? []).map((opt, optIdx) => {
                        const isRightOpt = optIdx === q.correctIndex;
                        const isMyPick = myChoice === optIdx;
                        const letter = ANSWER_THEMES[optIdx]?.letter ?? '?';

                        let boxClass =
                          'bg-slate-900/70 border-slate-800 text-slate-300';
                        if (isRightOpt) {
                          boxClass =
                            'bg-emerald-500/15 border-emerald-500/70 text-emerald-100';
                        } else if (isMyPick) {
                          boxClass =
                            'bg-rose-500/15 border-rose-500/70 text-rose-100';
                        }

                        return (
                          <div
                            key={optIdx}
                            className={`rounded-xl border px-3 py-2 text-xs sm:text-sm flex items-start justify-between gap-2 ${boxClass}`}
                          >
                            <div className="flex items-start gap-2 min-w-0">
                              <span className="font-mono font-bold opacity-80 shrink-0">
                                {letter}.
                              </span>
                              <span className="font-semibold leading-snug break-words">
                                {opt}
                              </span>
                            </div>
                            <div className="flex flex-col items-end gap-1 shrink-0 text-[10px] font-bold">
                              {isRightOpt && (
                                <span className="inline-flex items-center gap-1 text-emerald-300 whitespace-nowrap">
                                  <Check className="w-3 h-3" />
                                  <span>Bonne réponse</span>
                                </span>
                              )}
                              {isMyPick && (
                                <span
                                  className={`whitespace-nowrap ${
                                    isRightOpt ? 'text-amber-300' : 'text-rose-300'
                                  }`}
                                >
                                  Ta réponse
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {hasPersonalHistory && rec && myChoice === null && (
                      <p className="text-xs text-slate-400">
                        {rec.passed
                          ? 'Tu as passé cette question subsidiaire.'
                          : 'Tu n’avais pas sélectionné de réponse avant la fin du chrono.'}
                      </p>
                    )}

                    {q.punchline && (
                      <p className="text-xs sm:text-sm text-amber-300/95 bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-2">
                        {q.punchline}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
