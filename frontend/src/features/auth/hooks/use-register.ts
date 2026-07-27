import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { register } from '@/features/auth/api/auth-api'
import { authKeys } from '@/features/auth/api/query-keys'
import type { RegisterFormValues } from '@/features/auth/schemas/auth-schemas'
import { getApiErrorMessage } from '@/lib/api-error'
import { setAuthToken } from '@/lib/auth-token'

export function useRegister() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (values: RegisterFormValues) =>
      register({
        login: values.login,
        password: values.password,
        password_confirmation: values.passwordConfirm,
      }),
    onSuccess: (data) => {
      setAuthToken(data.token)
      queryClient.setQueryData(authKeys.session(), data.user)
      toast.success('Account created')
      navigate('/documents', { replace: true })
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Registration failed'))
    },
  })
}
