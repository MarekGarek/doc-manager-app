import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { login } from '@/features/auth/api/auth-api'
import { authKeys } from '@/features/auth/api/query-keys'
import type { LoginPayload } from '@/features/auth/types'
import { getApiErrorMessage } from '@/lib/api-error'
import { setAuthToken } from '@/lib/auth-token'

export function useLogin() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: LoginPayload) => login(payload),
    onSuccess: (data) => {
      setAuthToken(data.token)
      queryClient.setQueryData(authKeys.session(), data.user)
      toast.success('Signed in successfully')
      navigate('/documents', { replace: true })
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Sign in failed'))
    },
  })
}
