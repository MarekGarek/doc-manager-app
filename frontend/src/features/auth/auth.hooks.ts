import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  fetchCurrentUser,
  login,
  logout,
  register,
} from '@/features/auth/api/auth-api'
import { authKeys } from '@/features/auth/api/query-keys'
import { listPagePreferencesKeys } from '@/features/list-page-preferences/api/query-keys'
import type { RegisterFormValues } from '@/features/auth/schemas/auth-schemas'
import type { LoginPayload } from '@/features/auth/types'
import { getApiErrorMessage } from '@/lib/api-error'
import {
  clearAuthToken,
  getAuthToken,
  setAuthToken,
} from '@/lib/auth-token'

function useAuthSession() {
  const hasToken = Boolean(getAuthToken())

  return useQuery({
    queryKey: authKeys.session(),
    queryFn: fetchCurrentUser,
    enabled: hasToken,
    retry: false,
  })
}

function useIsAuthenticated(): boolean {
  const { data: user, isSuccess } = useAuthSession()
  return Boolean(getAuthToken()) && isSuccess && Boolean(user)
}

function useLogin() {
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

function useLogout() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: logout,
    onSettled: () => {
      clearAuthToken()
      queryClient.removeQueries({ queryKey: authKeys.all })
      queryClient.removeQueries({ queryKey: listPagePreferencesKeys.all })
      navigate('/login', { replace: true })
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Logout failed'))
    },
  })
}

function useRegister() {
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

export {
  useAuthSession,
  useIsAuthenticated,
  useLogin,
  useLogout,
  useRegister,
}
