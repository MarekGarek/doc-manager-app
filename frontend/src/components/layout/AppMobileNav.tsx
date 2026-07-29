import { useEffect } from 'react'
import { LogOut } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import { appNavItems } from '@/components/layout/app-nav'
import { useLogout } from '@/features/auth/auth.hooks'
import { cn } from '@/lib/utils'

type AppMobileNavProps = {
  open: boolean
  onClose: () => void
}

export function AppMobileNav({ open, onClose }: AppMobileNavProps) {
  const location = useLocation()
  const logoutMutation = useLogout()

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [open, onClose])

  useEffect(() => {
    onClose()
  }, [location.pathname, onClose])

  if (!open) return null

  return (
    <div
      id="app-mobile-nav"
      className="fixed inset-0 z-50 md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Main menu"
    >
      <button
        type="button"
        className="absolute inset-0 top-14 bg-secondary-950/50 backdrop-blur-sm"
        aria-label="Close menu"
        onClick={onClose}
      />
      <div className="absolute inset-x-0 top-14 flex max-h-[calc(100dvh-3.5rem)] flex-col border-b border-primary-700 bg-gradient-to-b from-primary-800 via-primary-800 to-primary-900 text-white shadow-xl ring-1 ring-primary-950/20">
        <nav
          className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-4 py-4"
          aria-label="Main navigation"
        >
          {appNavItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3.5 rounded-lg px-3 py-3.5 text-lg font-semibold transition-colors',
                  'hover:bg-primary-700/70',
                  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-200',
                  isActive && 'bg-primary-600 text-white shadow-sm',
                )
              }
            >
              <Icon className="size-6 shrink-0" aria-hidden />
              {label}
            </NavLink>
          ))}
          <div className="mt-3 border-t border-primary-600/80 pt-3">
            <button
              type="button"
              disabled={logoutMutation.isPending}
              onClick={() => logoutMutation.mutate()}
              className={cn(
                'flex w-full items-center gap-3.5 rounded-lg px-3 py-3.5 text-lg font-semibold transition-colors',
                'hover:bg-primary-700/70',
                'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-200',
                'disabled:cursor-not-allowed disabled:opacity-60',
              )}
            >
              <LogOut className="size-6 shrink-0" aria-hidden />
              {logoutMutation.isPending ? 'Signing out…' : 'Logout'}
            </button>
          </div>
        </nav>
      </div>
    </div>
  )
}
