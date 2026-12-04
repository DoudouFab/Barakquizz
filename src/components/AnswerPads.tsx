export interface AnswerOptionTheme {
  letter: 'A' | 'B' | 'C' | 'D';
  label: string;
  bgClass: string;
  hoverClass: string;
  ringClass: string;
  barClass: string;
}

export const ANSWER_THEMES: AnswerOptionTheme[] = [
  {
    letter: 'A',
    label: 'Triangle',
    bgClass: 'bg-[#E11D48] text-white',
    hoverClass: 'hover:bg-[#BE123C]',
    ringClass: 'ring-rose-300',
    barClass: 'bg-[#E11D48]',
  },
  {
    letter: 'B',
    label: 'Losange',
    bgClass: 'bg-[#2563EB] text-white',
    hoverClass: 'hover:bg-[#1D4ED8]',
    ringClass: 'ring-blue-300',
    barClass: 'bg-[#2563EB]',
  },
  {
    letter: 'C',
    label: 'Rond',
    bgClass: 'bg-[#D97706] text-white',
    hoverClass: 'hover:bg-[#B45309]',
    ringClass: 'ring-amber-300',
    barClass: 'bg-[#D97706]',
  },
  {
    letter: 'D',
    label: 'Carré',
    bgClass: 'bg-[#059669] text-white',
    hoverClass: 'hover:bg-[#047857]',
    ringClass: 'ring-emerald-300',
    barClass: 'bg-[#059669]',
  },
];

export function OptionShape({
  index,
  className = 'w-5 h-5',
}: {
  index: number;
  className?: string;
}) {
  if (index === 0) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 4L21 19H3L12 4Z" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 2L22 12L12 22L2 12L12 2Z" />
      </svg>
    );
  }
  if (index === 2) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="2" />
    </svg>
  );
}
