import instance from '@/api/instance'
const BASE_URL = 'users'

export interface IUser {
  id: number
  fullName: string
  email: string
  phone: string | null
  dateOfBirth: string | null
  address: string | null
  role: string
  gender: string | null
  identityNumber: string | null
  organization: string | null
}

// limit la 10
export const getUsers = async ({ page, keyword }: { page: number; keyword: string }) => {
  return instance.get(`${BASE_URL}`, {
    params: {
      page,
      keyword,
    },
  })
}
export const createUser = (userData: Partial<IUser>) => {
  return instance.post(`${BASE_URL}`, userData)
}

export const updateUser = (id: number, userData: IUser) => {
  return instance.put(`${BASE_URL}/${id}`, userData)
}

export const getUserById = (id: number) => {
  return instance.get(`${BASE_URL}/${id}`)
}

export const deleteUser = (id: number) => {
  return instance.delete(`${BASE_URL}/${id}`)
}
