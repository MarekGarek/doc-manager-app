import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { AuthFieldError } from '@/components/auth/AuthFieldError'
import { AuthFormButton } from '@/components/auth/AuthFormButton'
import { AuthFormCard } from '@/components/auth/AuthFormCard'
import { Input } from '@/components/ui'
import { useLogin } from '@/features/auth/hooks/use-login'
import {
  loginFormSchema,
  type LoginFormValues,
} from '@/features/auth/schemas/auth-schemas'

export function LoginForm() {
  const loginMutation = useLogin()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { login: '', password: '' },
  })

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
      <form
        className="flex flex-col gap-4"
        onSubmit={handleSubmit((values) => loginMutation.mutate(values))}
        noValidate
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor="login" className="text-sm font-medium text-white">
            Login
          </label>
          <Input
            id="login"
            autoComplete="username"
            aria-invalid={Boolean(errors.login)}
            aria-describedby={errors.login ? 'login-error' : undefined}
            {...register('login')}
          />
          {errors.login ? (
            <AuthFieldError id="login-error" message={errors.login.message ?? ''} />
          ) : null}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-sm font-medium text-white">
            Password
          </label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'password-error' : undefined}
            {...register('password')}
          />
          {errors.password ? (
            <AuthFieldError id="password-error" message={errors.password.message ?? ''} />
          ) : null}
        </div>
        <AuthFormButton disabled={loginMutation.isPending}>
          {loginMutation.isPending ? 'Signing in…' : 'Sign in'}
        </AuthFormButton>
      </form>
    </AuthFormCard>
  )
}
