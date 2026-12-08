import type { CSSProperties } from 'react';
import type { PartyGameId } from '../../shared/types';

export interface GameThemeConfig {
  id: PartyGameId;
  glyph: string;
  accentHex: string;
  pageBgHex: string;
  pageBgClass: string;
  backdropStyle: CSSProperties;
  headerBgClass: string;
  headerBorderClass: string;
  surfaceClass: string;
  surfaceSubtleClass: string;
  cardBorderClass: string;
  accentTextClass: string;
  accentMutedTextClass: string;
  accentSoftClass: string;
  inputFocusClass: string;
  selectedTileClass: string;
  primaryBtnClass: string;
  activeTabClass: string;
  tabSubtextClass: string;
  confettiColors: string[];
}

export const GAME_THEMES: Record<PartyGameId, GameThemeConfig> = {
  quiz: {
    id: 'quiz',
    glyph: '🍟',
    accentHex: '#F59E0B',
    pageBgHex: '#0B1120',
    pageBgClass: 'bg-[#0B1120]',
    backdropStyle: {
      backgroundColor: '#0B1120',
      backgroundImage:
        'radial-gradient(62% 45% at 20% 0%, rgba(245, 158, 11, 0.16) 0%, rgba(245, 158, 11, 0) 70%), radial-gradient(48% 38% at 86% 10%, rgba(239, 68, 68, 0.10) 0%, rgba(239, 68, 68, 0) 68%)',
    },
    headerBgClass: 'bg-[#0B1120]/92',
    headerBorderClass: 'border-amber-500/25',
    surfaceClass: 'bg-slate-900/95 border-amber-500/25',
    surfaceSubtleClass: 'bg-slate-950/85 border-slate-800',
    cardBorderClass: 'border-amber-400/45',
    accentTextClass: 'text-amber-400',
    accentMutedTextClass: 'text-amber-300',
    accentSoftClass: 'bg-amber-400/12 border-amber-400/45 text-amber-200',
    inputFocusClass: 'focus:border-amber-400',
    selectedTileClass: 'bg-amber-400 text-slate-950 ring-2 ring-amber-300',
    primaryBtnClass: 'bg-amber-400 hover:bg-amber-300 text-slate-950',
    activeTabClass: 'bg-amber-400 text-slate-950 border-amber-300 shadow-lg shadow-amber-500/20',
    tabSubtextClass: 'text-slate-900/80',
    confettiColors: ['#F59E0B', '#EF4444', '#10B981', '#FBBF24', '#F8FAFC'],
  },
  mouton: {
    id: 'mouton',
    glyph: '🐑',
    accentHex: '#10B981',
    pageBgHex: '#071612',
    pageBgClass: 'bg-[#071612]',
    backdropStyle: {
      backgroundColor: '#071612',
      backgroundImage:
        'radial-gradient(62% 45% at 20% 0%, rgba(16, 185, 129, 0.19) 0%, rgba(16, 185, 129, 0) 72%), radial-gradient(48% 38% at 85% 10%, rgba(52, 211, 153, 0.10) 0%, rgba(52, 211, 153, 0) 68%)',
    },
    headerBgClass: 'bg-[#071612]/92',
    headerBorderClass: 'border-emerald-500/30',
    surfaceClass: 'bg-[#0B201A]/95 border-emerald-500/30',
    surfaceSubtleClass: 'bg-[#06120E]/90 border-emerald-900/70',
    cardBorderClass: 'border-emerald-400/45',
    accentTextClass: 'text-emerald-400',
    accentMutedTextClass: 'text-emerald-300',
    accentSoftClass: 'bg-emerald-500/12 border-emerald-400/45 text-emerald-200',
    inputFocusClass: 'focus:border-emerald-400',
    selectedTileClass: 'bg-emerald-400 text-slate-950 ring-2 ring-emerald-300',
    primaryBtnClass: 'bg-emerald-400 hover:bg-emerald-300 text-slate-950',
    activeTabClass: 'bg-emerald-400 text-slate-950 border-emerald-300 shadow-lg shadow-emerald-500/20',
    tabSubtextClass: 'text-slate-900/80',
    confettiColors: ['#10B981', '#34D399', '#A7F3D0', '#F8FAFC', '#FBBF24'],
  },
  codenames: {
    id: 'codenames',
    glyph: '🕵️',
    accentHex: '#38BDF8',
    pageBgHex: '#091322',
    pageBgClass: 'bg-[#091322]',
    backdropStyle: {
      backgroundColor: '#091322',
      backgroundImage:
        'radial-gradient(58% 44% at 18% 0%, rgba(56, 189, 248, 0.18) 0%, rgba(56, 189, 248, 0) 70%), radial-gradient(48% 38% at 86% 8%, rgba(244, 63, 94, 0.13) 0%, rgba(244, 63, 94, 0) 68%)',
    },
    headerBgClass: 'bg-[#091322]/92',
    headerBorderClass: 'border-sky-500/30',
    surfaceClass: 'bg-[#0F1B2E]/95 border-sky-500/30',
    surfaceSubtleClass: 'bg-[#08101D]/90 border-sky-900/60',
    cardBorderClass: 'border-sky-400/45',
    accentTextClass: 'text-sky-400',
    accentMutedTextClass: 'text-sky-300',
    accentSoftClass: 'bg-sky-500/12 border-sky-400/45 text-sky-200',
    inputFocusClass: 'focus:border-sky-400',
    selectedTileClass: 'bg-sky-400 text-slate-950 ring-2 ring-sky-300',
    primaryBtnClass: 'bg-sky-400 hover:bg-sky-300 text-slate-950',
    activeTabClass: 'bg-sky-400 text-slate-950 border-sky-300 shadow-lg shadow-sky-500/20',
    tabSubtextClass: 'text-slate-900/80',
    confettiColors: ['#38BDF8', '#F43F5E', '#E2E8F0', '#0EA5E9', '#FB7185'],
  },
  loup_garou: {
    id: 'loup_garou',
    glyph: '🐺',
    accentHex: '#F43F5E',
    pageBgHex: '#140910',
    pageBgClass: 'bg-[#140910]',
    backdropStyle: {
      backgroundColor: '#140910',
      backgroundImage:
        'radial-gradient(62% 45% at 22% 0%, rgba(244, 63, 94, 0.20) 0%, rgba(244, 63, 94, 0) 70%), radial-gradient(48% 38% at 84% 10%, rgba(168, 85, 247, 0.12) 0%, rgba(168, 85, 247, 0) 68%)',
    },
    headerBgClass: 'bg-[#140910]/92',
    headerBorderClass: 'border-rose-500/30',
    surfaceClass: 'bg-[#1F0F19]/95 border-rose-500/30',
    surfaceSubtleClass: 'bg-[#10070D]/90 border-rose-950/80',
    cardBorderClass: 'border-rose-400/45',
    accentTextClass: 'text-rose-400',
    accentMutedTextClass: 'text-rose-300',
    accentSoftClass: 'bg-rose-500/12 border-rose-400/45 text-rose-200',
    inputFocusClass: 'focus:border-rose-400',
    selectedTileClass: 'bg-rose-500 text-white ring-2 ring-rose-300',
    primaryBtnClass: 'bg-rose-500 hover:bg-rose-400 text-white',
    activeTabClass: 'bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-500/25',
    tabSubtextClass: 'text-rose-100',
    confettiColors: ['#F43F5E', '#FB7185', '#FBBF24', '#E2E8F0', '#A855F7'],
  },
  qui_suis_je: {
    id: 'qui_suis_je',
    glyph: '🎭',
    accentHex: '#C084FC',
    pageBgHex: '#120B1F',
    pageBgClass: 'bg-[#120B1F]',
    backdropStyle: {
      backgroundColor: '#120B1F',
      backgroundImage:
        'radial-gradient(62% 45% at 20% 0%, rgba(192, 132, 252, 0.19) 0%, rgba(192, 132, 252, 0) 70%), radial-gradient(48% 38% at 85% 10%, rgba(232, 121, 249, 0.11) 0%, rgba(232, 121, 249, 0) 68%)',
    },
    headerBgClass: 'bg-[#120B1F]/92',
    headerBorderClass: 'border-purple-500/30',
    surfaceClass: 'bg-[#1B122E]/95 border-purple-500/30',
    surfaceSubtleClass: 'bg-[#0E081A]/90 border-purple-950/80',
    cardBorderClass: 'border-purple-400/45',
    accentTextClass: 'text-purple-300',
    accentMutedTextClass: 'text-purple-200',
    accentSoftClass: 'bg-purple-500/12 border-purple-400/45 text-purple-200',
    inputFocusClass: 'focus:border-purple-400',
    selectedTileClass: 'bg-purple-400 text-slate-950 ring-2 ring-purple-300',
    primaryBtnClass: 'bg-purple-400 hover:bg-purple-300 text-slate-950',
    activeTabClass: 'bg-purple-400 text-slate-950 border-purple-300 shadow-lg shadow-purple-500/20',
    tabSubtextClass: 'text-slate-900/80',
    confettiColors: ['#C084FC', '#E879F9', '#FBBF24', '#F8FAFC', '#A855F7'],
  },
  imposteur: {
    id: 'imposteur',
    glyph: '🕵️‍♂️',
    accentHex: '#2DD4BF',
    pageBgHex: '#061517',
    pageBgClass: 'bg-[#061517]',
    backdropStyle: {
      backgroundColor: '#061517',
      backgroundImage:
        'radial-gradient(62% 45% at 22% 0%, rgba(45, 212, 191, 0.18) 0%, rgba(45, 212, 191, 0) 70%), radial-gradient(48% 38% at 84% 10%, rgba(20, 184, 166, 0.11) 0%, rgba(20, 184, 166, 0) 68%)',
    },
    headerBgClass: 'bg-[#061517]/92',
    headerBorderClass: 'border-teal-500/30',
    surfaceClass: 'bg-[#0A1F22]/95 border-teal-500/30',
    surfaceSubtleClass: 'bg-[#051113]/90 border-teal-950/80',
    cardBorderClass: 'border-teal-400/45',
    accentTextClass: 'text-teal-300',
    accentMutedTextClass: 'text-teal-200',
    accentSoftClass: 'bg-teal-500/12 border-teal-400/45 text-teal-200',
    inputFocusClass: 'focus:border-teal-400',
    selectedTileClass: 'bg-teal-400 text-slate-950 ring-2 ring-teal-300',
    primaryBtnClass: 'bg-teal-400 hover:bg-teal-300 text-slate-950',
    activeTabClass: 'bg-teal-400 text-slate-950 border-teal-300 shadow-lg shadow-teal-500/20',
    tabSubtextClass: 'text-slate-900/80',
    confettiColors: ['#2DD4BF', '#14B8A6', '#F8FAFC', '#38BDF8', '#FBBF24'],
  },
  time_bomb: {
    id: 'time_bomb',
    glyph: '💣',
    accentHex: '#EF4444',
    pageBgHex: '#16090A',
    pageBgClass: 'bg-[#16090A]',
    backdropStyle: {
      backgroundColor: '#16090A',
      backgroundImage:
        'radial-gradient(62% 45% at 22% 0%, rgba(239, 68, 68, 0.21) 0%, rgba(239, 68, 68, 0) 70%), radial-gradient(48% 38% at 84% 10%, rgba(245, 158, 11, 0.13) 0%, rgba(245, 158, 11, 0) 68%)',
    },
    headerBgClass: 'bg-[#16090A]/92',
    headerBorderClass: 'border-red-500/35',
    surfaceClass: 'bg-[#210E10]/95 border-red-500/30',
    surfaceSubtleClass: 'bg-[#120708]/90 border-red-950/80',
    cardBorderClass: 'border-red-400/45',
    accentTextClass: 'text-red-400',
    accentMutedTextClass: 'text-amber-300',
    accentSoftClass: 'bg-red-500/12 border-red-400/45 text-red-200',
    inputFocusClass: 'focus:border-red-400',
    selectedTileClass: 'bg-red-500 text-white ring-2 ring-red-300',
    primaryBtnClass: 'bg-red-500 hover:bg-red-400 text-white',
    activeTabClass: 'bg-red-500 text-white border-red-400 shadow-lg shadow-red-500/25',
    tabSubtextClass: 'text-red-100',
    confettiColors: ['#EF4444', '#F59E0B', '#10B981', '#F8FAFC', '#FCA5A5'],
  },
  gartic_phone: {
    id: 'gartic_phone',
    glyph: '📞',
    accentHex: '#EC4899',
    pageBgHex: '#170A16',
    pageBgClass: 'bg-[#170A16]',
    backdropStyle: {
      backgroundColor: '#170A16',
      backgroundImage:
        'radial-gradient(62% 45% at 20% 0%, rgba(236, 72, 153, 0.20) 0%, rgba(236, 72, 153, 0) 70%), radial-gradient(48% 38% at 85% 10%, rgba(244, 114, 182, 0.12) 0%, rgba(244, 114, 182, 0) 68%)',
    },
    headerBgClass: 'bg-[#170A16]/92',
    headerBorderClass: 'border-pink-500/30',
    surfaceClass: 'bg-[#230F21]/95 border-pink-500/30',
    surfaceSubtleClass: 'bg-[#130812]/90 border-pink-950/80',
    cardBorderClass: 'border-pink-400/45',
    accentTextClass: 'text-pink-400',
    accentMutedTextClass: 'text-pink-300',
    accentSoftClass: 'bg-pink-500/12 border-pink-400/45 text-pink-200',
    inputFocusClass: 'focus:border-pink-400',
    selectedTileClass: 'bg-pink-500 text-white ring-2 ring-pink-300',
    primaryBtnClass: 'bg-pink-500 hover:bg-pink-400 text-white',
    activeTabClass: 'bg-pink-500 text-white border-pink-400 shadow-lg shadow-pink-500/25',
    tabSubtextClass: 'text-pink-100',
    confettiColors: ['#EC4899', '#F472B6', '#FBBF24', '#38BDF8', '#F8FAFC'],
  },
  fake_artist: {
    id: 'fake_artist',
    glyph: '🎨',
    accentHex: '#FB923C',
    pageBgHex: '#160E07',
    pageBgClass: 'bg-[#160E07]',
    backdropStyle: {
      backgroundColor: '#160E07',
      backgroundImage:
        'radial-gradient(62% 45% at 20% 0%, rgba(251, 146, 60, 0.20) 0%, rgba(251, 146, 60, 0) 70%), radial-gradient(48% 38% at 85% 10%, rgba(249, 115, 22, 0.12) 0%, rgba(249, 115, 22, 0) 68%)',
    },
    headerBgClass: 'bg-[#160E07]/92',
    headerBorderClass: 'border-orange-500/30',
    surfaceClass: 'bg-[#21160B]/95 border-orange-500/30',
    surfaceSubtleClass: 'bg-[#120B05]/90 border-orange-950/80',
    cardBorderClass: 'border-orange-400/45',
    accentTextClass: 'text-orange-400',
    accentMutedTextClass: 'text-orange-300',
    accentSoftClass: 'bg-orange-500/12 border-orange-400/45 text-orange-200',
    inputFocusClass: 'focus:border-orange-400',
    selectedTileClass: 'bg-orange-400 text-slate-950 ring-2 ring-orange-300',
    primaryBtnClass: 'bg-orange-400 hover:bg-orange-300 text-slate-950',
    activeTabClass: 'bg-orange-400 text-slate-950 border-orange-300 shadow-lg shadow-orange-500/20',
    tabSubtextClass: 'text-slate-900/80',
    confettiColors: ['#FB923C', '#F97316', '#FACC15', '#38BDF8', '#F8FAFC'],
  },
  jackbox: {
    id: 'jackbox',
    glyph: '📺',
    accentHex: '#818CF8',
    pageBgHex: '#0B0D22',
    pageBgClass: 'bg-[#0B0D22]',
    backdropStyle: {
      backgroundColor: '#0B0D22',
      backgroundImage:
        'radial-gradient(62% 45% at 20% 0%, rgba(129, 140, 248, 0.20) 0%, rgba(129, 140, 248, 0) 70%), radial-gradient(48% 38% at 85% 10%, rgba(99, 102, 241, 0.12) 0%, rgba(99, 102, 241, 0) 68%)',
    },
    headerBgClass: 'bg-[#0B0D22]/92',
    headerBorderClass: 'border-indigo-500/30',
    surfaceClass: 'bg-[#121533]/95 border-indigo-500/30',
    surfaceSubtleClass: 'bg-[#080A1B]/90 border-indigo-950/80',
    cardBorderClass: 'border-indigo-400/45',
    accentTextClass: 'text-indigo-300',
    accentMutedTextClass: 'text-indigo-200',
    accentSoftClass: 'bg-indigo-500/12 border-indigo-400/45 text-indigo-200',
    inputFocusClass: 'focus:border-indigo-400',
    selectedTileClass: 'bg-indigo-400 text-slate-950 ring-2 ring-indigo-300',
    primaryBtnClass: 'bg-indigo-400 hover:bg-indigo-300 text-slate-950',
    activeTabClass: 'bg-indigo-400 text-slate-950 border-indigo-300 shadow-lg shadow-indigo-500/20',
    tabSubtextClass: 'text-slate-900/80',
    confettiColors: ['#818CF8', '#6366F1', '#FBBF24', '#EC4899', '#F8FAFC'],
  },
  blooket: {
    id: 'blooket',
    glyph: '🏴‍☠️',
    accentHex: '#FBBF24',
    pageBgHex: '#141006',
    pageBgClass: 'bg-[#141006]',
    backdropStyle: {
      backgroundColor: '#141006',
      backgroundImage:
        'radial-gradient(62% 45% at 20% 0%, rgba(251, 191, 36, 0.20) 0%, rgba(251, 191, 36, 0) 70%), radial-gradient(48% 38% at 85% 10%, rgba(234, 179, 8, 0.12) 0%, rgba(234, 179, 8, 0) 68%)',
    },
    headerBgClass: 'bg-[#141006]/92',
    headerBorderClass: 'border-yellow-500/30',
    surfaceClass: 'bg-[#1E180A]/95 border-yellow-500/30',
    surfaceSubtleClass: 'bg-[#100D04]/90 border-yellow-950/80',
    cardBorderClass: 'border-yellow-400/45',
    accentTextClass: 'text-yellow-300',
    accentMutedTextClass: 'text-yellow-200',
    accentSoftClass: 'bg-yellow-500/12 border-yellow-400/45 text-yellow-200',
    inputFocusClass: 'focus:border-yellow-400',
    selectedTileClass: 'bg-yellow-400 text-slate-950 ring-2 ring-yellow-300',
    primaryBtnClass: 'bg-yellow-400 hover:bg-yellow-300 text-slate-950',
    activeTabClass: 'bg-yellow-400 text-slate-950 border-yellow-300 shadow-lg shadow-yellow-500/20',
    tabSubtextClass: 'text-slate-900/80',
    confettiColors: ['#FBBF24', '#FDE047', '#F59E0B', '#10B981', '#F8FAFC'],
  },
};

export function getGameTheme(game?: PartyGameId | null): GameThemeConfig {
  if (game && GAME_THEMES[game]) {
    return GAME_THEMES[game];
  }
  return GAME_THEMES.quiz;
}
