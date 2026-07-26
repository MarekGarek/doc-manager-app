import { Outlet } from 'react-router-dom'
import { AppFooter } from '@/components/layout/AppFooter'
import { AppHeader } from '@/components/layout/AppHeader'
import { AppSidebar } from '@/components/layout/AppSidebar'

export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-secondary-50 text-secondary-900">
      <AppHeader />
      <div className="flex min-h-0 flex-1">
        <AppSidebar />
        <main className="min-w-0 flex-1 overflow-auto px-4 py-6 sm:px-6 sm:py-8">
          <Outlet />
        </main>
      </div>
      <AppFooter />
    </div>
  )
}
