export function AppFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto border-t border-primary-800 bg-gradient-to-r from-primary-700 via-primary-500 to-primary-600">
      <div className="flex w-full justify-center px-4 py-4 text-center text-sm text-white sm:px-6">
        <p>© {year} Document Manager System</p>
      </div>
    </footer>
  )
}
