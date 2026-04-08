// authRef.ts
export const authRef = {
  token: null as string | null,
  setToken(token: string | null) {
    this.token = token
  },
}
