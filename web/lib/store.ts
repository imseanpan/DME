import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

interface SidebarState {
  collapsed: boolean
  setCollapsed: (value: boolean) => void
  mobileMenuOpen: boolean
  setMobileMenuOpen: (value: boolean) => void
}

export const useSidebar = create<SidebarState>()(
  persist(
    (set) => ({
      collapsed: false,
      setCollapsed: (value) => set({ collapsed: value }),
      mobileMenuOpen: false,
      setMobileMenuOpen: (value) => set({ mobileMenuOpen: value }),
    }),
    {
      name: 'sidebar-store',
      storage: createJSONStorage(() => localStorage),
    }
  )
)

type Theme = 'violet' | 'blue' | 'green' | 'red' | 'rose' | 'orange' | 'yellow' | 'zinc' | 'slate' | 'stone' | 'gray' | 'neutral'

interface ThemeState {
  theme: Theme
  setTheme: (theme: Theme) => void
}

export const useTheme = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'violet',
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'theme-store',
      storage: createJSONStorage(() => localStorage),
    }
  )
)

