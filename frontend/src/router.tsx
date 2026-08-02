import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { RequireAuth } from '@/features/auth/components/RequireAuth'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { DocumentsPage } from '@/features/documents/pages/DocumentsPage'
import { NotFoundPage } from '@/components/errors/NotFoundPage'
import { TagsPage } from '@/features/tags/pages/TagsPage'
import { UsersPage } from '@/features/users/pages/UsersPage'

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to="/documents" replace /> },
      { path: 'documents', element: <DocumentsPage /> },
      { path: 'users', element: <UsersPage /> },
      { path: 'tags', element: <TagsPage /> },
      { path: 'settings', element: <Navigate to="/tags" replace /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
