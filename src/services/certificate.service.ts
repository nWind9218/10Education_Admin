import instance from '@/api/instance'
const BASE_URL = 'certificates'

export const getCertificates = async () => {
  return instance.get(`${BASE_URL}`)
}

export const getCertificateById = (id: number) => {
  return instance.get(`${BASE_URL}/${id}`)
}
