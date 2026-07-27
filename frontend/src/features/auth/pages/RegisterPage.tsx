import { AuthLayout } from '@/components/auth/AuthLayout'
import { RegisterForm } from '@/components/auth/RegisterForm'
import { GuestOnly } from '@/features/auth/components/GuestOnly'

export function RegisterPage() {
  return (
    <GuestOnly>
      <AuthLayout>
        <RegisterForm />
      </AuthLayout>
    </GuestOnly>
  )
}
