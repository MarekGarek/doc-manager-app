import { z } from 'zod'

// Kept in sync with backend validation (LoginRequest / RegisterRequest)
// and the `login` DB column length. If you change these, update:
// - backend/app/Http/Requests/Auth/LoginRequest.php
// - backend/app/Http/Requests/Auth/RegisterRequest.php
// - backend/database/migrations/..._create_users_table.php
const loginField = z
  .string()
  .trim()
  .min(4, 'Login must be at least 4 characters')
  .max(50, 'Login must be at most 50 characters')

const passwordField = z
  .string()
  .min(4, 'Password must be at least 4 characters')
  .max(50, 'Password must be at most 50 characters')

export const loginFormSchema = z.object({
  login: loginField,
  password: passwordField,
})

export type LoginFormValues = z.infer<typeof loginFormSchema>

export const registerFormSchema = z
  .object({
    login: loginField,
    password: passwordField,
    passwordConfirm: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: 'Passwords do not match',
    path: ['passwordConfirm'],
  })

export type RegisterFormValues = z.infer<typeof registerFormSchema>
