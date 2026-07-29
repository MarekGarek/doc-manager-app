import { Outlet } from 'react-router-dom'
import { AppFooter } from '@/components/layout/AppFooter'
import { AppHeader } from '@/components/layout/AppHeader'
import { AppSidebar } from '@/components/layout/AppSidebar'
import { AppShellProvider } from '@/components/layout/app-shell-context'

function AppLayoutMain() {
  return (
    <div className="flex min-h-screen flex-col bg-secondary-50 text-secondary-900">
      <AppHeader />
      <div className="flex min-h-0 flex-1">
        <AppSidebar />
        <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-auto">
          <Outlet />
        </main>
      </div>
      <AppFooter />
    </div>
  )
}

export function AppLayout() {
  return (
    <AppShellProvider>
      <AppLayoutMain />
    </AppShellProvider>
  )
}
