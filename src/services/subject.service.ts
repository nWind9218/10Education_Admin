import instance from '@/api/instance'
const BASE_URL = 'subjects'

export const getSubjects = async () => {
  return instance.get(`${BASE_URL}/active`)
}

export const getSubjectById = (id: number) => {
  return instance.get(`${BASE_URL}/${id}`)
}
