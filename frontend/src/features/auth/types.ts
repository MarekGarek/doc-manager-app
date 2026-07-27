export type User = {
  id: number
  login: string
}

export type AuthResponse = {
  user: User
  token: string
}

export type LoginPayload = {
  login: string
  password: string
}

export type RegisterPayload = {
  login: string
  password: string
  password_confirmation: string
}
