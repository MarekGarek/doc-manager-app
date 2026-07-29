import { ChevronLeft, ChevronRight } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { appNavItems } from '@/components/layout/app-nav'
import { useAppShell } from '@/components/layout/app-shell.hooks'
import { cn } from '@/lib/utils'

export function AppSidebar() {
  const { sidebarCollapsed, toggleSidebarCollapsed } = useAppShell()

  return (
    <aside
      className={cn(
        'relative z-30 hidden shrink-0 flex-col border-r border-primary-800 bg-gradient-to-b from-primary-800 via-primary-800 to-primary-800 text-white transition-[width] duration-200 ease-out md:flex',
        sidebarCollapsed ? 'w-14' : 'w-56',
      )}
      aria-label="Main navigation"
    >
      <nav className="flex flex-1 flex-col gap-1 p-2 pt-3">
        {appNavItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            title={sidebarCollapsed ? label : undefined}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-md px-2.5 py-2.5 text-sm font-medium transition-colors',
                'hover:bg-primary-700/60',
                'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-300',
                isActive && 'bg-primary-600/80 shadow-sm',
                sidebarCollapsed && 'justify-center px-2',
              )
            }
          >
            <Icon className="size-5 shrink-0" aria-hidden />
            <span
              className={cn(
                'truncate transition-opacity duration-200',
                sidebarCollapsed ? 'sr-only' : 'opacity-100',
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
          onClick={toggleSidebarCollapsed}
          aria-expanded={!sidebarCollapsed}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={cn(
            'flex w-full items-center gap-3 rounded-md text-sm font-medium text-primary-100 transition-colors',
            'hover:bg-primary-700/60',
            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-300',
            sidebarCollapsed ? 'justify-center px-2 py-2.5' : 'px-2.5 py-3',
          )}
        >
          {sidebarCollapsed ? (
            <ChevronRight className="size-6 shrink-0" aria-hidden />
          ) : (
            <ChevronLeft className="size-6 shrink-0" aria-hidden />
          )}
          <span className={cn(sidebarCollapsed ? 'sr-only' : 'truncate')}>
            Collapse
          </span>
        </button>
      </div>
    </aside>
  )
}
