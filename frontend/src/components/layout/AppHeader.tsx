import { FileText, LogOut } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui'
import { useLogout } from '@/features/auth/hooks/use-logout'

export function AppHeader() {
  const logoutMutation = useLogout()

  return (
    <header className="border-b border-primary-800 bg-gradient-to-r from-primary-700 via-primary-500 to-primary-600">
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
        <Button
          variant="primary"
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
          aria-label="Logout"
          className="group relative shrink-0 overflow-hidden px-2.5 py-2 hover:bg-surface active:bg-surface sm:px-4"
        >
          <span
            className="absolute inset-0 -translate-x-full bg-primary-50 transition-transform duration-500 ease-out group-hover:translate-x-0 group-active:bg-surface"
            aria-hidden
          />
          <span className="relative z-10 inline-flex items-center gap-2">
            <LogOut className="size-4 shrink-0" aria-hidden />
            <span className="hidden sm:inline">
              {logoutMutation.isPending ? 'Signing out…' : 'Logout'}
            </span>
          </span>
        </Button>
      </div>
    </header>
  )
}
