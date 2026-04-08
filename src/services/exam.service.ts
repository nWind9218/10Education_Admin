import instance from '@/api/instance'
import { IBaseSearchOptions, IExamSession } from '@/types'
const BASE_URL = 'exam-sessions'

export interface IExamSessionOptions extends IBaseSearchOptions {
  sortBy?: string
  examLocationId?: string
}

export const getExamSessions = async (searchOptions: IExamSessionOptions) => {
  return instance.get(`${BASE_URL}`, {
    params: {
      ...searchOptions,
    },
  })
}
export const getExamLocations = async () => {
  return instance.get(`exam-locations/active`)
}

export const createExamSession = (data: Partial<IExamSession>) => {
  return instance.post(`${BASE_URL}`, data)
}

export const updateExamSession = (id: number, data: Partial<IExamSession>) => {
  return instance.put(`${BASE_URL}/${id}`, data)
}

export const getExamSessionById = (id: number) => {
  return instance.get(`${BASE_URL}/${id}`)
}

export const deleteExamSession = (id: number) => {
  return instance.delete(`${BASE_URL}/${id}`)
}

export const addExamSchedule = (schedule: {
  examId: string
  slotIndex: number
  startTime: string
  endTime: string
}) => {
  return instance.post(`/exam-schedules`, schedule)
}

export const getExamRegistrations = (examId: number, searchOptions: IBaseSearchOptions) => {
  return instance.get(`exam-registrations/exam-sessions/${examId}`, {
    params: {
      ...searchOptions,
    },
  })
}

export const getAvailableExamSessions = () => {
  return instance.get(`${BASE_URL}/available/all`)
}

export const updateExamSessionStatus = (id: number, isAvailable: boolean) => {
  return instance.patch(`${BASE_URL}/set-availability`, { examSessionId: id, isAvailable })
}
