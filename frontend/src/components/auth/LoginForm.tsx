import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthFormButton } from '@/components/auth/AuthFormButton'
import { AuthFormCard } from '@/components/auth/AuthFormCard'
import { Input } from '@/components/ui'

export function LoginForm() {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // TODO: auth API
  }

  return (
    <AuthFormCard
      title="Sign in"
      footer={
        <p className="text-white">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-medium underline-offset-2 hover:underline"
          >
            Sign up
          </Link>
        </p>
      }
    >
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="login" className="text-sm font-medium text-white">
            Login
          </label>
          <Input
            id="login"
            name="login"
            autoComplete="username"
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-sm font-medium text-white">
            Password
          </label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </div>
        <AuthFormButton>Sign in</AuthFormButton>
      </form>
    </AuthFormCard>
  )
}
