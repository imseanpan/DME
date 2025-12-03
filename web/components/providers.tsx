"use client"

import type * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"
import { useEffect } from "react"
import { useTheme as useThemeStore } from "@/lib/store"
import { Toaster } from "@workspace/ui/components/toaster"

function ThemeApplier() {
  const { theme } = useThemeStore()

  useEffect(() => {
    // 移除所有主题类
    document.documentElement.classList.remove(
      'theme-violet',
      'theme-blue',
      'theme-green',
      'theme-red',
      'theme-rose',
      'theme-orange',
      'theme-yellow',
      'theme-zinc',
      'theme-slate',
      'theme-stone',
      'theme-gray',
      'theme-neutral'
    )
    // 添加当前主题类
    if (theme !== 'violet') {
      document.documentElement.classList.add(`theme-${theme}`)
    }
  }, [theme])

  return null
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      enableColorScheme
    >
      <ThemeApplier />
      {children}
      <Toaster />
    </NextThemesProvider>
  )
}

