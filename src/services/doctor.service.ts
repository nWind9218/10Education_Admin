import instance from '@/api/instance'
const BASE_URL = 'class'

interface IClass {
  id: number
  tenLop: string
  tenMon: string
  tenChungChi: string
  hocPhi: number
}

interface IClassSearchOptions {
  page?: number
  limit?: number
  search?: string
}

export const getClass = async (searchOptions: IClassSearchOptions) => {
  return instance.get(`${BASE_URL}/all`, {
    params: {
      ...searchOptions,
    },
  })
}
export const createClass = (classData: IClass) => {
  return instance.post(`${BASE_URL}/create`, classData)
}

export const updateClass = (classData: IClass) => {
  return instance.put(`${BASE_URL}/update`, classData)
}

export const getClassById = (id: number) => {
  return instance.get(`${BASE_URL}/${id}`)
}

export const deleteClass = (id: number) => {
  return instance.delete(`${BASE_URL}/${id}`)
}
