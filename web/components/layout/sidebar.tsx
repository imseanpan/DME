'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, FileText, Settings, Users, X, ChevronRight, LayoutDashboard, UserCog, Shield, GitBranch, ExternalLink } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSidebar } from '@/lib/store'

interface MenuItem {
  title: string
  icon: LucideIcon
  href?: string
  external?: boolean // 是否在新窗口打开
  children?: {
    title: string
    href: string
  }[]
}

const menuItems: MenuItem[] = [
  {
    title: '首页',
    icon: Home,
    href: '/dashboard',
  },
  {
    title: '流程图',
    icon: GitBranch,
    href: '/flow',
    external: true,
  },
  {
    title: '用户管理',
    icon: Users,
    children: [
      {
        title: '用户列表',
        href: '/dashboard/users',
      },
      {
        title: '角色管理',
        href: '/dashboard/users/roles',
      },
      {
        title: '权限设置',
        href: '/dashboard/users/permissions',
      },
    ],
  },
  {
    title: '系统管理',
    icon: Settings,
    children: [
      {
        title: '系统设置',
        href: '/dashboard/settings',
      },
      {
        title: '日志管理',
        href: '/dashboard/settings/logs',
      },
    ],
  },
  {
    title: '文档',
    icon: FileText,
    href: '/dashboard/docs',
  },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { collapsed, mobileMenuOpen, setMobileMenuOpen } = useSidebar()
  const [hovered, setHovered] = useState(false)
  const [openSubMenus, setOpenSubMenus] = useState<number[]>([])

  // 判断侧边栏是否应该展开显示文字
  const isExpanded = !collapsed || hovered

  // 切换子菜单展开/折叠
  const toggleSubMenu = (index: number) => {
    setOpenSubMenus((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    )
  }

  // 判断菜单项是否激活
  const isMenuActive = (item: MenuItem) => {
    if (item.href) {
      return pathname === item.href
    }
    if (item.children) {
      return item.children.some((child) => pathname === child.href)
    }
    return false
  }

  return (
    <>
      {/* 移动端遮罩层 */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              setMobileMenuOpen(false)
            }
          }}
          role="button"
          tabIndex={0}
          aria-label="Close menu overlay"
        />
      )}

      {/* 侧边栏 */}
      <aside
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={cn(
          'fixed top-16 left-0 bottom-0 bg-card border-r border-border z-50 transition-all duration-300 overflow-y-auto',
          'lg:translate-x-0',
          {
            // 移动端
            'translate-x-0 w-64': mobileMenuOpen,
            '-translate-x-full': !mobileMenuOpen,
            // 桌面端
            'lg:w-64': !collapsed,
            'lg:w-[72px] lg:hover:w-64': collapsed,
          }
        )}
      >
        {/* 移动端关闭按钮 */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="absolute top-4 right-4 p-2 hover:bg-muted rounded-lg lg:hidden"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>

        {/* 菜单列表 */}
        <nav className={cn('p-4 space-y-1', {
          'lg:space-y-2': collapsed && !hovered,
        })}>
          {menuItems.map((item, index) => {
            const Icon = item.icon
            const isActive = isMenuActive(item)
            const hasChildren = item.children && item.children.length > 0
            const isSubMenuOpen = openSubMenus.includes(index)

            return (
              <div key={item.title}>
                {/* 主菜单项 */}
                {hasChildren ? (
                  <button
                    type="button"
                    onClick={() => toggleSubMenu(index)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors group text-sm',
                      'hover:bg-primary hover:text-primary-foreground',
                      isActive && 'bg-primary text-primary-foreground',
                      {
                        'lg:justify-center': collapsed && !hovered,
                      }
                    )}
                    title={!isExpanded ? item.title : undefined}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className={cn(
                      'flex-1 font-medium text-left transition-all duration-300',
                      {
                        'lg:hidden': collapsed && !hovered,
                        'lg:inline': isExpanded,
                      }
                    )}>
                      {item.title}
                    </span>
                    {hasChildren && isExpanded && (
                      <ChevronRight className={cn(
                        'w-3 h-3 transition-transform duration-200',
                        { 'rotate-90': isSubMenuOpen }
                      )} />
                    )}
                  </button>
                ) : (
                  <Link
                    href={item.href!}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noopener noreferrer' : undefined}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2 rounded-lg transition-colors group text-sm',
                      'hover:bg-primary hover:text-primary-foreground',
                      isActive && 'bg-primary text-primary-foreground',
                      {
                        'lg:justify-center': collapsed && !hovered,
                      }
                    )}
                    onClick={() => setMobileMenuOpen(false)}
                    title={!isExpanded ? item.title : undefined}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className={cn(
                      'font-medium transition-all duration-300 flex-1',
                      {
                        'lg:hidden': collapsed && !hovered,
                        'lg:inline': isExpanded,
                      }
                    )}>
                      {item.title}
                    </span>
                    {item.external && isExpanded && (
                      <ExternalLink className="w-3 h-3 opacity-50" />
                    )}
                  </Link>
                )}

                {/* 二级菜单 */}
                {hasChildren && isSubMenuOpen && isExpanded && (
                  <div className="mt-1 ml-3 pl-3 border-l-2 border-border space-y-0.5">
                    {item.children?.map((child) => {
                      const isChildActive = pathname === child.href
                      return (
                        <Link
                          key={child.href}
                          href={child.href}
                          className={cn(
                            'block px-3 py-1.5 text-xs rounded-lg transition-colors',
                            'hover:bg-muted',
                            isChildActive
                              ? 'text-primary bg-primary/10 font-medium'
                              : 'text-muted-foreground'
                          )}
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          {child.title}
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </nav>
      </aside>
    </>
  )
}
