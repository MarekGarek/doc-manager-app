import { FileText, LogOut } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PrimarySweepButton } from '@/components/ui'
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
      </div>
    </header>
  )
}
