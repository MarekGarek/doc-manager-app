import { useCallback, useState } from 'react'
import { FileText, LogOut, Menu, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AppMobileNav } from '@/components/layout/AppMobileNav'
import { PrimarySweepButton } from '@/components/ui'
import { useLogout } from '@/features/auth/auth.hooks'

function AppHeaderDesktopLogout() {
  const logoutMutation = useLogout()

  return (
    <PrimarySweepButton
      onClick={() => logoutMutation.mutate()}
      disabled={logoutMutation.isPending}
      aria-label="Logout"
    >
      <LogOut className="size-4 shrink-0" aria-hidden />
      <span className="hidden sm:inline">
        {logoutMutation.isPending ? 'Signing out…' : 'Logout'}
      </span>
    </PrimarySweepButton>
  )
}

export function AppHeader() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const closeMobileNav = useCallback(() => setMobileNavOpen(false), [])

  return (
    <>
      <header className="relative z-40 border-b border-primary-800 bg-gradient-to-r from-primary-700 via-primary-500 to-primary-600">
        <div className="flex w-full items-center justify-between gap-3 px-4 py-2.5 sm:px-6 sm:py-3">
          <Link
            to="/"
            className="flex min-w-0 origin-left items-center gap-2 text-white transition-transform duration-200 ease-out hover:scale-[1.03]"
          >
            <FileText className="size-5 shrink-0 sm:size-6" aria-hidden />
            <h1 className="truncate text-xl font-bold tracking-tight sm:text-xl">
              Doc-manager
            </h1>
          </Link>

          <button
            type="button"
            className="rounded-lg border border-primary-200/30 bg-primary-900/35 p-2.5 text-white shadow-sm transition-colors hover:bg-primary-900/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-100 md:hidden"
            aria-expanded={mobileNavOpen}
            aria-controls="app-mobile-nav"
            aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileNavOpen((open) => !open)}
          >
            {mobileNavOpen ? (
              <X className="size-7" strokeWidth={2.25} aria-hidden />
            ) : (
              <Menu className="size-7" strokeWidth={2.25} aria-hidden />
            )}
          </button>

          <div className="max-md:hidden">
            <AppHeaderDesktopLogout />
          </div>
        </div>
      </header>
      <AppMobileNav open={mobileNavOpen} onClose={closeMobileNav} />
    </>
  )
}
