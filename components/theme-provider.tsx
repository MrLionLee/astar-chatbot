'use client';

import { ThemeProvider as NextThemesProvider, ThemeProviderProps } from 'next-themes';
// 直接从 next-themes 导入类型

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
