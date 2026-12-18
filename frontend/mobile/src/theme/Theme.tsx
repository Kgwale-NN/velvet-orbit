import { createContext, useContext } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from './colors';

export const themes = {
  Blush: colors.background,
  Pearl: ['#F2EFF1', '#FFFFFF'],
} as const;
export type Theme = keyof typeof themes;
export const ThemeContext = createContext<Theme>('Blush');

export function ThemedBackground({ children }: { children: React.ReactNode }) {
  const theme = useContext(ThemeContext);
  return <LinearGradient colors={themes[theme]} style={{ flex: 1 }}>{children}</LinearGradient>;
}
