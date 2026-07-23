export type AuthResponse = {
  token: string
  userId: number | undefined
  status: "success" | "fail"
  tags: string[]
  message: string
}

export type TokenUserType = {
  uid: number
  tags: string[]
  iat: number
  exp: number
}
