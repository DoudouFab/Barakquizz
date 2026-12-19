import type { RoomSettings, SpecialRoundType } from './types';

function shuffleCopy<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Computes a per-question special-round schedule where 70% to 80% of questions
 * remain standard base-rule rounds ('normal') and ~20% to 30% carry a special twist
 * (Quitte ou Double, Questions Subsidiaires, Mort Subite, or Dernière question x2).
 */
export function buildSpecialRoundSchedule(
  totalQuestions: number,
  settings: Pick<
    RoomSettings,
    | 'betModeEnabled'
    | 'subsidiaryEnabled'
    | 'suddenDeathEnabled'
    | 'doublePointsLastRound'
  >
): SpecialRoundType[] {
  const n = Math.max(0, Math.floor(totalQuestions));
  const schedule: SpecialRoundType[] = Array.from({ length: n }, () => 'normal');
  if (n <= 1) return schedule;

  const activeModes: SpecialRoundType[] = [];
  if (settings.betModeEnabled) activeModes.push('bet');
  if (settings.subsidiaryEnabled) activeModes.push('subsidiary');
  if (settings.suddenDeathEnabled) activeModes.push('sudden_death');

  // If no periodic special mode is enabled, only the optional final x2 round applies.
  if (activeModes.length === 0) {
    if (settings.doublePointsLastRound) {
      schedule[n - 1] = 'double';
    }
    return schedule;
  }

  // Keep >= 70% (target ~75%, i.e., 70%–80%) of questions under standard base rules.
  const maxSpecialAllowed = Math.max(1, Math.floor(n * 0.3));
  const totalSpecial = Math.max(
    1,
    Math.min(maxSpecialAllowed, Math.round(n * 0.25))
  );

  // Reserve the last question for Double Points only when at least 1 other slot
  // remains for the explicitly enabled special modes.
  let remainingSlots = totalSpecial;
  const useDoubleLast = settings.doublePointsLastRound && totalSpecial >= 2;
  if (useDoubleLast) {
    schedule[n - 1] = 'double';
    remainingSlots -= 1;
  }

  if (remainingSlots <= 0) return schedule;

  // Pick evenly spaced, non-adjacent indices starting from Q2 (index 1)
  // and leave a normal gap before the final double round when possible.
  const minIdx = 1;
  const maxIdx = useDoubleLast && n - 3 >= minIdx ? n - 3 : n - 1;
  const span = Math.max(1, maxIdx - minIdx + 1);
  const actualSlots = Math.min(remainingSlots, span);

  const chosenIndices: number[] = [];
  for (let k = 0; k < actualSlots; k++) {
    let candidate =
      actualSlots === 1
        ? Math.floor((minIdx + maxIdx) / 2)
        : Math.round(minIdx + (k * (maxIdx - minIdx)) / (actualSlots - 1));

    // Nudge forward if colliding with an already chosen index
    while (chosenIndices.includes(candidate) && candidate < maxIdx) {
      candidate += 1;
    }
    while (chosenIndices.includes(candidate) && candidate > minIdx) {
      candidate -= 1;
    }
    if (!chosenIndices.includes(candidate)) {
      chosenIndices.push(candidate);
    }
  }

  const orderedModes = shuffleCopy(activeModes);
  chosenIndices.forEach((roundIdx, slotIdx) => {
    schedule[roundIdx] = orderedModes[slotIdx % orderedModes.length];
  });

  return schedule;
}

export const TEST_DEMO_SPECIAL_SCHEDULE: SpecialRoundType[] = [
  'bet',
  'subsidiary',
  'normal',
];

export const SPECIAL_ROUND_LABELS: Record<SpecialRoundType, string> = {
  normal: 'Règle de base',
  bet: 'Quitte ou Double',
  subsidiary: 'Question Subsidiaire',
  sudden_death: 'Mort Subite',
  double: 'Dernière x2',
};
