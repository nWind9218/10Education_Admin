import instance from '@/api/instance'
import { authRef } from '@/api/authRef'

const baseURL = `/auth`

export const loginGoogleService = async (payload: { accessToken: string }) => {
  const response = await instance.post(`${baseURL}/login/google`, payload)
  const { accessToken } = response.data
  if (accessToken) {
    authRef.setToken(accessToken) // set ref
  }
  return response
}

export const loginFacebookService = async (body: object) => {
  const response = await instance.post(`${baseURL}/facebook-login`, body)
  return response
}

export const forgetPasswordService = async (body: object) => {
  const response = await instance.post(`${baseURL}/forgot-password`, body)
  return response
}
