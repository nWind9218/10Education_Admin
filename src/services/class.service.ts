import instance from '@/api/instance'
import { IBaseSearchOptions } from '@/types'

const BASE_URL = 'classes'

// Đổi lại interface cho khớp BE
interface IClass {
  id: number
  class_name: string
  fee: number
  subject: {
    subjectName: string
  }
  certification: {
    certificateName: string
  }
  schedules: {
    id: number
    startTime: string
    endTime: string
  }[]
}

export interface IClassSearchOptions extends IBaseSearchOptions {
  orderBy?: string
  subjectId?: number | ''
}

export const getClass = async (searchOptions: IClassSearchOptions) => {
  return instance.get(`${BASE_URL}`, {
    params: {
      ...searchOptions,
    },
  })
}

export const createClass = (classData: Partial<IClass>) => {
  return instance.post(`${BASE_URL}`, classData)
}

export const updateClass = (id: number, classData: IClass) => {
  return instance.put(`${BASE_URL}/${id}`, classData)
}

export const getClassById = (id: number) => {
  return instance.get(`${BASE_URL}/${id}`)
}

export const deleteClass = (id: number) => {
  return instance.delete(`${BASE_URL}/${id}`)
}

export const addSchedule = (schedule: { classId: string; slotIndex: number; startTime: string; endTime: string }) => {
  return instance.post(`/class-schedules`, schedule)
}

export const getStudentsInClass = (classId: number, searchOptions: IBaseSearchOptions) => {
  return instance.get(`class-registrations/class/${classId}`, {
    params: {
      ...searchOptions,
    },
  })
}

export const getRelevantClasses = (classId: number) => {
  return instance.get(`${BASE_URL}/available-class/relevant-class`, {
    params: {
      classId,
    },
  })
}

export const updateClassStatus = (id: number, isAvailable: boolean) => {
  return instance.patch(`${BASE_URL}/set-availability`, { classId: id, isAvailable })
}
