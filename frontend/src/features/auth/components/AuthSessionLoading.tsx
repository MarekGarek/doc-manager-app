/** Full-viewport loading while `/auth/me` (or similar) resolves. */
export function AuthSessionLoading() {
  return (
    <div className="app-auth-backdrop flex min-h-screen items-center justify-center text-secondary-600">
      Loading…
    </div>
  )
}
