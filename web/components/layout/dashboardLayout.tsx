'use client'

import Header from './header'
import Sidebar from './sidebar'
import { useSidebar } from '@/lib/store'
import { cn } from '@/lib/utils'

interface DashboardLayoutProps {
  children: React.ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { collapsed } = useSidebar()

  return (
    <div className="min-h-screen bg-background">
      {/* 顶部导航栏 */}
      <Header />

      {/* 侧边栏 */}
      <Sidebar />

      {/* 主内容区域 */}
      <main className={cn(
        'pt-16 transition-all duration-300',
        {
          'lg:pl-64': !collapsed,
          'lg:pl-[72px]': collapsed,
        }
      )}>
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  )
}
