import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { AuthFieldError } from '@/components/auth/AuthFieldError'
import { AuthFormButton } from '@/components/auth/AuthFormButton'
import { AuthFormCard } from '@/components/auth/AuthFormCard'
import { Input } from '@/components/ui'
import { useRegister } from '@/features/auth/hooks/use-register'
import {
  registerFormSchema,
  type RegisterFormValues,
} from '@/features/auth/schemas/auth-schemas'

export function RegisterForm() {
  const registerMutation = useRegister()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: { login: '', password: '', passwordConfirm: '' },
  })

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
      <form
        className="flex flex-col gap-4"
        onSubmit={handleSubmit((values) => registerMutation.mutate(values))}
        noValidate
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor="register-login" className="text-sm font-medium text-white">
            Login
          </label>
          <Input
            id="register-login"
            autoComplete="username"
            aria-invalid={Boolean(errors.login)}
            aria-describedby={errors.login ? 'register-login-error' : undefined}
            {...register('login')}
          />
          {errors.login ? (
            <AuthFieldError
              id="register-login-error"
              message={errors.login.message ?? ''}
            />
          ) : null}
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
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? 'register-password-error' : undefined
            }
            {...register('password')}
          />
          {errors.password ? (
            <AuthFieldError
              id="register-password-error"
              message={errors.password.message ?? ''}
            />
          ) : null}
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
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.passwordConfirm)}
            aria-describedby={
              errors.passwordConfirm ? 'register-password-confirm-error' : undefined
            }
            {...register('passwordConfirm')}
          />
          {errors.passwordConfirm ? (
            <AuthFieldError
              id="register-password-confirm-error"
              message={errors.passwordConfirm.message ?? ''}
            />
          ) : null}
        </div>
        <AuthFormButton disabled={registerMutation.isPending}>
          {registerMutation.isPending ? 'Creating account…' : 'Create account'}
        </AuthFormButton>
      </form>
    </AuthFormCard>
  )
}
