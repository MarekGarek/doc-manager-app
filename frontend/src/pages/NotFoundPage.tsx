import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="text-center">
      <h1 className="text-2xl font-bold">404</h1>
      <p className="mt-2 text-secondary-600">Stránka neexistuje.</p>
      <Link to="/" className="mt-4 inline-block text-sm font-medium underline">
        Späť na úvod
      </Link>
    </div>
  )
}
