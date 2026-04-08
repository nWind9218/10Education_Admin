import instance from '@/api/instance'

export const getClassPayments = async (searchOptions: {
  page: number
  filter: string
  sortBy: string
  keyword: string
  searchBy: 'fullName' | 'phone'
}) => {
  return instance.get(`class-registrations/all`, {
    params: {
      ...searchOptions,
      filter: searchOptions.filter === 'all' ? '' : searchOptions.filter,
    },
  })
}

export const getExamPayments = async (searchOptions: {
  page: number
  filter: string
  sortBy: string
  keyword: string
  searchBy: 'fullName' | 'identityNumber' | 'phone'
}) => {
  return instance.get(`exam-registrations/all`, {
    params: {
      ...searchOptions,
      filter: searchOptions.filter === 'all' ? '' : searchOptions.filter,
    },
  })
}

export const getAllOrders = async (searchOptions: { code: string; page: number }) => {
  return instance.get(`orders/paid-orders`, {
    params: {
      code: searchOptions.code,
      page: searchOptions.page,
    },
  })
}

// Hàm xóa tất cả thanh toán chưa thanh toán (khi quá hạn 3 ngày)
export const deleteUnpaidClassPayments = async () => {
  return instance.delete(`class-registrations/unpaid/all`)
}

// Hàm xóa tất cả thanh toán chưa thanh toán (khi quá hạn 3 ngày)
export const deleteUnpaidExamPayments = async () => {
  return instance.delete(`exam-registrations/unpaid/all`)
}

export const getPaymentById = (id: number) => {
  return instance.get(`class-registrations/${id}`)
}

export const confirmPayment = ({ code, paidAmount }: { code: string; paidAmount: number }) => {
  return instance.patch(`orders/payment-status`, {
    paidAmount,
    code,
  })
}

export const deleteExamPayment = (id: number) => {
  return instance.delete(`exam-registrations/${id}`)
}

export const deleteClassPayment = (id: number) => {
  return instance.delete(`class-registrations/${id}`)
}

export const exportPaidOrders = (date: string) => {
  return instance.get(`orders/export/excel/paid-orders`, {
    params: {
      createdAt: date,
    },
  })
}
