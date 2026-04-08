export interface ISubject {
  id: string
  subjectName: string
}

export type IExamPeriod = 'Buổi Sáng' | 'Buổi Chiều' | 'Buổi Tối' | 'Không xác định'

export interface IClassRegistrationOnClasses {
  id: string
  classRegistrationId: string
  classId: string
  class: IClass
  certificate: ICertification
  classRegistration: IClassRegistration
}

export interface IClassRegistration {
  id: string
  userId: string
  classId: string
  class: IClass
  user: IUser
  gender: string
  identityNumber: string
  dateOfBirth: string
  fullName: string
  address: string
  email: string
  phone: string
  organization: string
}

export interface IClass {
  id: number
  className: string
  fee: number
  subject: ISubject
  certification: ICertification
  linkGroup: string
  linkMeeting: string
  isAvailable: boolean
  classRegistrationsOnClasses: IClassRegistrationOnClasses[]
  schedules: ISchedule[]
}

export interface IUser {
  id: number
  email: string
  fullName: string
  phone: string
  organization: string
  role: string
}

export interface ISchedule {
  id: number
  classId: string
  class: IClass
  startTime: string
  slotIndex: number
  endTime: string
}

export interface IRegistration {
  id: number
  userId: number
  fullName: string
  email: string
  phone: string
  dateOfBirth: string
  address: string
  organization: string
  gender: string
  identityNumber: string
  referralSource?: IReferralSource
}

export interface IExamRegistration extends IRegistration {
  examSupporterId: number
  examSupporter: IExamSupporter
}

export interface IExamSupporter {
  id: number
  supporterName: string
}

export interface IReferralSource {
  id: number
  referralName: string
}
export interface IBaseSearchOptions {
  page?: number
  limit?: number
  keyword?: string
}

export interface IExamSession {
  id: number
  examLocationId: number
  slot: number
  period: IExamPeriod
  fee: number
  linkMap: string
  startTime: string
  endTime: string
  date: string
  capacity: number
  examLocation: IExamLocation
  isAvailable: boolean
}

export interface ICertification {
  id: number
  certificateName: string
  language: string
  version: string
}

export interface IExamRegistrationOnSession {
  id: number
  examSessionId: number
  examSession: IExamSession
  subject: ISubject
  certification: ICertification
  examLanguage: string
  examVersion: string
}

export interface IExamLocation {
  id: number
  city: string
  address: string
}

export interface IOrder {
  id: number
  code: string
  isPaid: boolean
  fee: number
  paidAmount: number
  transferMethod: string
  createdAt: string
  updatedAt: string
}

export interface IExamPayment {
  id: number
  referralSourceId: number
  userId: number
  orderId: number
  fullName: string
  identityNumber: string
  email: string
  phone: string
  dateOfBirth: string
  gender: string
  address: string
  organization: string
  createdAt: string
  updatedAt: string
  examSupporter: IExamSupporter
  examRegistrationsOnSessions: IExamRegistrationOnSession[]
  referralSource: IReferralSource
  order: IOrder
  paidAmount: number
  createdAt: string
}

export interface IClassPayment {
  id: number
  fullName: string
  identityNumber: string
  email: string
  phone: string
  dateOfBirth: string
  address: string
  organization: string
  classRegistrationsOnClasses: IClassRegistrationOnClasses[]
  paidAmount: number
  referralSource: IReferralSource
  order: IOrder
  createdAt: string
}

export interface IOrderPayment {
  full_name: string
  identity_number: string
  code: string
  type: string
  date_of_birth: string
  email: string
  is_paid: boolean
  created_at: string
}
