import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="flex-1 px-4 py-6 text-center sm:px-6 sm:py-8">
      <h1 className="text-2xl font-bold">404</h1>
      <p className="mt-2 text-secondary-600">Page not found.</p>
      <Link
        to="/documents"
        className="mt-4 inline-block text-sm font-medium underline"
      >
        Back to documents
      </Link>
    </div>
  )
}
