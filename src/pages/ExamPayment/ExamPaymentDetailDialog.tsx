'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
dayjs.extend(utc)
import { IExamPayment, IExamRegistrationOnSession } from '@/types'

type ExamPaymentDetailDialogProps = {
  row: IExamPayment
  trigger: React.ReactNode
}

export function ExamPaymentDetailDialog({ row, trigger }: ExamPaymentDetailDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto md:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Chi tiết thanh toán ca thi</DialogTitle>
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
                <span className="font-medium">Trường/Tổ chức:</span> {row.organization}
              </p>
            </div>

            <div className="border p-2">
              <p>
                <span className="font-medium">CCCD/CMND:</span> {row.identityNumber}
              </p>
            </div>

            <div className="border p-2">
              <p>
                <span className="font-medium">Giới tính:</span>{' '}
                {row.gender === 'MALE' ? 'Nam' : row.gender === 'FEMALE' ? 'Nữ' : 'Không xác định'}
              </p>
            </div>
            <div className="border p-2">
              <p>
                <span className="font-medium">Hướng dẫn bởi:</span> {row?.examSupporter?.supporterName || '—'}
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
          <h3 className="mb-2 font-semibold">Danh sách ca thi đăng ký</h3>
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-200 text-sm">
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
                {row.examRegistrationsOnSessions?.map((reg: IExamRegistrationOnSession, i: number) => (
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
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
