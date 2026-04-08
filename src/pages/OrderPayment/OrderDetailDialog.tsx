'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
dayjs.extend(utc)
import { IClassPayment, IClassRegistrationOnClasses, IExamPayment, IExamRegistrationOnSession } from '@/types'

type OrderDetailDialogProps = {
  row: IClassPayment | IExamPayment | IOrderPayment
  trigger: React.ReactNode
  type: 'class' | 'exam'
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function OrderDetailDialog({ row, trigger, type, open, onOpenChange }: OrderDetailDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto md:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Chi tiết thanh toán {type === 'class' ? 'lớp học' : 'ca thi'}</DialogTitle>
        </DialogHeader>

        {/* Thông tin học viên */}
        <div className="mb-6">
          <h3 className="mb-2 font-semibold">Thông tin học viên</h3>
          <div className="grid grid-cols-2 text-sm">
            <div className="border p-2">
              <p>
                <span className="font-medium">Họ và tên:</span> {row.fullName}
              </p>
            </div>
            <div className="border p-2">
              <p>
                <span className="font-medium">Email:</span> {row.email}
              </p>
            </div>
            <div className="border p-2">
              <p>
                <span className="font-medium">Số điện thoại:</span> {row.phone}
              </p>
            </div>
            <div className="border p-2">
              <p>
                <span className="font-medium">Ngày sinh:</span> {dayjs.utc(row.dateOfBirth).format('DD/MM/YYYY')}
              </p>
            </div>
            <div className="border p-2">
              <p>
                <span className="font-medium">Địa chỉ:</span> {row.address}
              </p>
            </div>
            <div className="border p-2">
              <p>
                <span className="font-medium">Tổ chức:</span> {row.organization}
              </p>
            </div>
            <div className="border p-2">
              <p>
                <span className="font-medium">Trường/Tổ chức:</span> {row.organization}
              </p>
            </div>
            <div className="border p-2">
              <p>
                <span className="font-medium">Đăng ký lúc:</span> {dayjs(row.createdAt).format('DD/MM/YYYY HH:mm:ss')}
              </p>
            </div>
          </div>
        </div>

        {/* Thông tin thanh toán */}
        <div className="mb-6">
          <h3 className="mb-2 font-semibold">Thông tin thanh toán</h3>
          <div className="grid grid-cols-2 text-sm">
            <p className="border p-2">
              <span className="font-medium">Mã đơn:</span> {row.order?.code}
            </p>
            <p className="border p-2">
              <span className="font-medium">Trạng thái:</span> {row.order?.isPaid ? 'Đã thanh toán' : 'Chưa thanh toán'}
            </p>
            <p className="border p-2">
              <span className="font-medium">Số tiền phải trả:</span> {row.order?.fee?.toLocaleString('vi-VN')} VND
            </p>
            <p className="border p-2">
              <span className="font-medium">Số tiền đã trả:</span>{' '}
              {row.order?.paidAmount ? `${row.order?.paidAmount.toLocaleString('vi-VN')} VND` : '0 VND'}
            </p>
          </div>
        </div>

        {/* Thông tin lớp đăng ký */}
        <div>
          <h3 className="mb-2 font-semibold">Danh sách lớp đăng ký</h3>
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-200 text-sm">
              {type === 'class' ? (
                <tbody>
                  {(row as IClassPayment).classRegistrationsOnClasses?.map(
                    (reg: IClassRegistrationOnClasses, i: number) => (
                      <tr key={i}>
                        <td className="border px-3 py-2">{reg.class?.className}</td>
                      </tr>
                    ),
                  )}
                </tbody>
              ) : (
                <>
                  <thead className="border bg-gray-50">
                    <tr>
                      <th className="border px-3 py-2 text-left">Ca thi</th>
                      <th className="border px-3 py-2 text-left">Địa điểm</th>
                      <th className="border px-3 py-2 text-left">Môn thi</th>
                      <th className="border px-3 py-2 text-left">Ngôn ngữ</th>
                      <th className="border px-3 py-2 text-left">Phiên bản</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(row as IExamPayment).examRegistrationsOnSessions?.map(
                      (reg: IExamRegistrationOnSession, i: number) => (
                        <tr key={i}>
                          <td className="border px-3 py-2">
                            {dayjs.utc(reg.examSession.startTime).format('DD/MM/YYYY')} - Ca {reg.examSession.slot}:{' '}
                            {dayjs.utc(reg.examSession.startTime).format('HH:mm')} -{' '}
                            {dayjs.utc(reg.examSession.endTime).format('HH:mm')}
                          </td>
                          <td className="border px-3 py-2">
                            {reg.examSession.examLocation.city} - {reg.examSession.examLocation.address}
                          </td>
                          <td className="border px-3 py-2">{reg.subject?.subjectName}</td>
                          <td className="border px-3 py-2">{reg.examLanguage}</td>
                          <td className="border px-3 py-2">{reg.examVersion}</td>
                        </tr>
                      ),
                    )}
                  </tbody>
                </>
              )}
            </table>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
