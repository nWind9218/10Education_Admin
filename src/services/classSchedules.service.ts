import instance from '@/api/instance'
const BASE_URL = 'class-schedules'

interface IClassSchedule {
  classId: number
  slotIndex: number
  startTime: string
  endTime: string
}
export const createClassSchedule = (classSchedule: IClassSchedule) => {
  return instance.post(`${BASE_URL}`, classSchedule)
}

export const updateClassSchedule = (id: number, classSchedule: IClassSchedule) => {
  return instance.put(`${BASE_URL}/${id}`, classSchedule)
}

export const getClassScheduleById = (id: number) => {
  return instance.get(`${BASE_URL}/${id}`)
}

export const deleteClassSchedule = (id: number) => {
  return instance.delete(`${BASE_URL}/${id}`)
}
