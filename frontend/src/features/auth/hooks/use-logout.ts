import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { logout } from '@/features/auth/api/auth-api'
import { authKeys } from '@/features/auth/api/query-keys'
import { getApiErrorMessage } from '@/lib/api-error'
import { clearAuthToken } from '@/lib/auth-token'

export function useLogout() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: logout,
    onSettled: () => {
      clearAuthToken()
      queryClient.removeQueries({ queryKey: authKeys.all })
      navigate('/login', { replace: true })
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Logout failed'))
    },
  })
}
