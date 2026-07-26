import type { ReactNode } from 'react'

type AuthFormCardProps = {
  title: string
  children: ReactNode
  footer?: ReactNode
}

export function AuthFormCard({ title, children, footer }: AuthFormCardProps) {
  return (
    <div className="rounded-xl border border-primary-800/60 bg-gradient-to-br from-primary-700 via-primary-300 to-primary-500 p-6 shadow-lg shadow-primary-950/25">
      <h1 className="mb-6 text-center text-xl font-bold tracking-tight text-white">
        {title}
      </h1>
      {children}
      {footer ? (
        <div className="mt-6 text-center text-sm">{footer}</div>
      ) : null}
    </div>
  )
}
