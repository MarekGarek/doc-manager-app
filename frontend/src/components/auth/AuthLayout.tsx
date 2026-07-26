import type { ReactNode } from 'react'

type AuthLayoutProps = {
  children: ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="app-auth-backdrop relative flex min-h-screen items-center justify-center px-4 py-8">
      <div className="relative z-10 w-full max-w-sm">{children}</div>
    </div>
  )
}
