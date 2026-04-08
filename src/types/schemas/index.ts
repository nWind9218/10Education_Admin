import { z } from 'zod'

export const classSchema = z.object({
  className: z.string().min(1, 'Tên lớp không được để trống'),
  fee: z.coerce.number({ error: 'Học phí phải là số' }).positive('Học phí phải lớn hơn 0'),
  subjectId: z.number().min(1, 'Phải chọn môn học'),
  certificateId: z.number().min(1, 'Phải chọn chứng chỉ'),
  linkGroup: z.string().min(1, 'Link group lớp không được để trống'),
  linkMeeting: z.string().min(1, 'Link zoom không được để trống'),
})

export const examSessionSchema = z.object({
  examLocationId: z.number().min(1, 'Phải chọn địa điểm thi'),
  startTime: z.string().min(1, 'Thời gian bắt đầu không được để trống'),
  endTime: z.string().min(1, 'Thời gian kết thúc không được để trống'),
  date: z.string().min(1, 'Ngày thi không được để trống'),
  capacity: z.coerce.number({ error: 'Số lượng thí sinh phải là số' }).min(1, 'Số lượng thí sinh không được để trống'),
})

export const ExamSchema = z.object({
  examDate: z.string().min(1, 'Phải chọn ngày thi'),
  startTime: z.string().min(1, 'Phải nhập thời gian bắt đầu'),
  endTime: z.string().min(1, 'Phải nhập thời gian kết thúc'),
  slot: z.number().min(1, 'Phải chọn ca thi'),
  examLocationId: z.number().min(1, 'Phải chọn khu vực thi'),
  period: z.enum(['Buổi Sáng', 'Buổi Chiều', 'Buổi Tối', 'Không xác định'], {
    error: 'Phải chọn buổi thi',
  }),
  capacity: z.coerce.number({ error: 'Phải nhập số lượng thí sinh' }).positive('Phải nhập số lượng thí sinh'),
  fee: z.coerce.number({ error: 'Chi phí thi phải là số' }).positive('Phải nhập chi phí thi'),
  linkMap: z.string().min(1, 'Phải nhập link nhúng Google map'),
})
