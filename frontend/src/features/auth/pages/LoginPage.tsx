import { AuthLayout } from '@/components/auth/AuthLayout'
import { LoginForm } from '@/components/auth/LoginForm'
import { GuestOnly } from '@/features/auth/components/GuestOnly'

export function LoginPage() {
  return (
    <GuestOnly>
      <AuthLayout>
        <LoginForm />
      </AuthLayout>
    </GuestOnly>
  )
}
