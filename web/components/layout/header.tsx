'use client'

import { Menu } from 'lucide-react'
import { useSidebar } from '@/lib/store'
import { cn } from '@/lib/utils'
import { ThemeSwitcher } from '@/components/themeSwitcher'

export default function Header() {
  const { collapsed, setCollapsed, setMobileMenuOpen } = useSidebar()

  return (
    <header className="h-16 border-b border-border bg-card fixed top-0 left-0 right-0 z-40">
      <div className="h-full px-4 flex items-center justify-between">
        {/* 左侧 - 菜单切换按钮和Logo */}
        <div className="flex items-center gap-4">
          {/* 移动端菜单按钮 */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-1.5 hover:bg-muted rounded-md transition-colors lg:hidden"
            aria-label="Toggle mobile menu"
          >
            <Menu className="w-4 h-4" />
          </button>

          {/* 桌面端折叠按钮 */}
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:block relative hover:opacity-70 transition-opacity"
            aria-label="Toggle sidebar"
          >
            <div
              className={cn(
                'flex flex-col justify-between w-5 h-4 transform transition-all duration-300 origin-center overflow-hidden',
                {
                  '-translate-x-1.5 rotate-180': collapsed,
                }
              )}
            >
              <div
                className={cn(
                  'bg-foreground h-0.5 transform transition-all duration-300 origin-left delay-150',
                  {
                    'rotate-42 w-[11px]': collapsed,
                    'w-7': !collapsed,
                  }
                )}
              />
              <div
                className={cn(
                  'bg-foreground h-0.5 w-7 rounded transform transition-all duration-300',
                  {
                    'translate-x-10': collapsed,
                  }
                )}
              />
              <div
                className={cn(
                  'bg-foreground h-0.5 transform transition-all duration-300 origin-left delay-150',
                  {
                    '-rotate-43 w-[11px]': collapsed,
                    'w-7': !collapsed,
                  }
                )}
              />
            </div>
          </button>

          <h1 className="text-base font-semibold">后台管理系统</h1>
        </div>

        {/* 右侧 - 用户操作区域 */}
        <div className="flex items-center gap-4">
          <ThemeSwitcher />
          <div className="text-xs text-muted-foreground">
            欢迎回来
          </div>
        </div>
      </div>
    </header>
  )
}
