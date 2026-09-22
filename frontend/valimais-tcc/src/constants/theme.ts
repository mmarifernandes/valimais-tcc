/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
  },
} as const;


export const COLORS = {
  green: '#4AAD0E',          // verde principal
  greenLight: '#E8F5DE',     // verde claro (fundo suave)
  yellow: '#FDBE08',         // amarelo/dourado
  yellowLight: '#FFF8DC',    // amarelo claro (fundo suave)
  red: '#DC1B23',            // vermelho (botão primário)
  redLight: '#FDECEA',       // vermelho claro (fundo suave)
  white: '#FEFDFD',          // branco
  black: '#000000',          // preto
  lightGray: '#D2D2D2',      // cinza claro (bordas)
  brown: '#482A1C',          // marrom
  background: '#F5F5F5',     // fundo das telas
  surface: '#FFFFFF',        // fundo de cards
  cream: '#FFFDF0',          // fundo estilo bloco de notas
  creamBorder: '#F6E8CA',    // bordas e linhas do bloco de notas
  textPrimary: '#000000',    // texto principal
  textSecondary: '#444444',  // texto secundário
  textOnColor: '#FEFDFD',    // texto sobre fundo colorido
} as const;

// ícones padrão para cada categoria de produtos
export const CATEGORY_ICONS = {
  hortifrúti: 'fruit-cherries',
  hortifrutti: 'fruit-cherries',
  laticínios: 'cheese',
  laticinios: 'cheese',
  mercearia: 'cart',
  congelados: 'snowflake',
  bebidas: 'cup',
  carnes: 'food-steak',
  padaria: 'baguette',
} as const;

export function getCategoryIcon(category?: string): string {
  if (!category) return 'tag-outline';
  const key = category.toLowerCase().trim() as keyof typeof CATEGORY_ICONS;
  return CATEGORY_ICONS[key] || 'tag-outline';
}

export type ColorKey = keyof typeof COLORS;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
