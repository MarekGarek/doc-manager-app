import { useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  ChevronLeft,
  ChevronRight,
  Files,
  Settings,
  Users,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'

type NavItem = {
  to: string
  label: string
  icon: LucideIcon
}

const navItems: NavItem[] = [
  { to: '/documents', label: 'Documents', icon: Files },
  { to: '/users', label: 'Users', icon: Users },
  { to: '/settings', label: 'System settings', icon: Settings },
]

export function AppSidebar() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={cn(
        'flex shrink-0 flex-col border-r border-primary-800 bg-gradient-to-b from-primary-800 via-primary-800 to-primary-800 text-white transition-[width] duration-200 ease-out',
        collapsed ? 'w-14' : 'w-56',
      )}
      aria-label="Main navigation"
    >
      <nav className="flex flex-1 flex-col gap-1 p-2 pt-3">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-md px-2.5 py-2.5 text-sm font-medium transition-colors',
                'hover:bg-primary-700/60',
                'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-300',
                isActive && 'bg-primary-600/80 shadow-sm',
                collapsed && 'justify-center px-2',
              )
            }
          >
            <Icon className="size-5 shrink-0" aria-hidden />
            <span
              className={cn(
                'truncate transition-opacity duration-200',
                collapsed ? 'sr-only' : 'opacity-100',
              )}
            >
              {label}
            </span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-primary-700/80 p-2">
        <button
          type="button"
          onClick={() => setCollapsed((value) => !value)}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={cn(
            'flex w-full items-center gap-3 rounded-md px-2.5 py-2.5 text-sm font-medium text-primary-100 transition-colors',
            'hover:bg-primary-700/60',
            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-300',
            collapsed && 'justify-center px-2',
          )}
        >
          {collapsed ? (
            <ChevronRight className="size-5 shrink-0" aria-hidden />
          ) : (
            <ChevronLeft className="size-5 shrink-0" aria-hidden />
          )}
          <span className={cn(collapsed ? 'sr-only' : 'truncate')}>
            Collapse
          </span>
        </button>
      </div>
    </aside>
  )
}
