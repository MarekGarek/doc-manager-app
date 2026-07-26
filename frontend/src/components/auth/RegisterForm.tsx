import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthFormButton } from '@/components/auth/AuthFormButton'
import { AuthFormCard } from '@/components/auth/AuthFormCard'
import { Input } from '@/components/ui'

export function RegisterForm() {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // TODO: auth API
  }

  return (
    <AuthFormCard
      title="Sign up"
      footer={
        <p className="text-white">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium underline-offset-2 hover:underline"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="register-login" className="text-sm font-medium text-white">
            Login
          </label>
          <Input
            id="register-login"
            name="login"
            autoComplete="username"
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="register-password"
            className="text-sm font-medium text-white"
          >
            Password
          </label>
          <Input
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="register-password-confirm"
            className="text-sm font-medium text-white"
          >
            Confirm password
          </label>
          <Input
            id="register-password-confirm"
            name="passwordConfirm"
            type="password"
            autoComplete="new-password"
            required
          />
        </div>
        <AuthFormButton>Create account</AuthFormButton>
      </form>
    </AuthFormCard>
  )
}
