import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Search, Eye, Check, Loader2, RotateCcw, Trash2 } from 'lucide-react'
import { Select } from '@/components/ui/select'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  confirmPayment,
  deleteUnpaidClassPayments,
  getClassPayments,
} from '@/services/payment.service'
import { PaginationWithLinks } from '@/components/ui/pagination-with-links'
import { useDebounce } from '@/hooks/debounce'
import { useState, useEffect } from 'react'
import { TooltipContent, Tooltip, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'
import { PaymentDetailDialog } from './PaymentDetailDialog'
import { toast } from 'sonner'
import { AxiosError } from 'axios'
import { PaymentConfirmDialog } from '../ExamPayment/PaymentConfirmDialog'
import dayjs from 'dayjs'
import { IClassPayment } from '@/types'
import DeleteConfirm from '@/components/Common/DeleteConfirm'

const ClassPayment = () => {
  const ROW_PER_PAGE = 10
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [sortBy, setSortBy] = useState('newest_create_at')
  const [filterBy, setFilterBy] = useState('all')

  const debouncedSearch = useDebounce(search, 500)

  const {
    data: resPayments,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ['payments', page, debouncedSearch, sortBy, filterBy],
    queryFn: () =>
      getClassPayments({ page, filter: filterBy, sortBy: sortBy, keyword: debouncedSearch, searchBy: searchBy }),
    refetchOnWindowFocus: false,
  })
  // fullName,identityNumber,phone

  const [searchBy, setSearchBy] = useState<'fullName'| 'phone'>('fullName') // fullName,identityNumber,phone

  const payments = resPayments?.data?.data?.data || []

  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: ({ code, paidAmount }: { code: string; paidAmount: number }) => confirmPayment({ code, paidAmount }),
    onSuccess: () => {
      toast.success('Xác nhận thanh toán thành công')
      queryClient.invalidateQueries({ queryKey: ['payments'] })
    },
    onError: (error) => {
      if (error instanceof AxiosError) {
        toast.error('Xác nhận thanh toán thất bại', {
          description: error.response?.data?.message || 'Có lỗi xảy ra',
        })
      } else {
        toast.error('Xác nhận thanh toán thất bại', {
          description: 'Vui lòng thử lại sau',
        })
      }
    },
  })

  // // Delete payment
  // const { mutate: deleteMutation, isPending: isDeleting } = useMutation({
  //   mutationFn: (id: number) => deleteClassPayment(id),
  //   onSuccess: () => {
  //     toast.success('Xóa thanh toán thành công')
  //     queryClient.invalidateQueries({ queryKey: ['payments'] })
  //   },
  //   onError: (error) => {
  //     if (error instanceof AxiosError) {
  //       toast.error('Xóa thanh toán thất bại', {
  //         description: error.response?.data?.message || 'Có lỗi xảy ra',
  //       })
  //     } else {
  //       toast.error('Xóa thanh toán thất bại', {
  //         description: 'Vui lòng thử lại sau',
  //       })
  //     }
  //   },
  // })
  const { mutate: deleteUnpaidPayments, isPending: isDeletingUnpaidPayments } = useMutation({
    mutationFn: () => deleteUnpaidClassPayments(),
    onSuccess: () => {
      toast.success('Xóa thanh toán thành công')
      queryClient.invalidateQueries({ queryKey: ['payments'] })
    },
    onError: (error) => {
      if (error instanceof AxiosError) {
        toast.error('Xóa thanh toán thất bại', {
          description: error.response?.data?.message || 'Có lỗi xảy ra',
        })
      } else {
        toast.error('Xóa thanh toán thất bại', {
          description: 'Vui lòng thử lại sau',
        })
      }
    },
  })

  const handleConfirmPayment = (code: string, paidAmount: number) => {
    mutation.mutate({ code, paidAmount })
  }

  const handleDeleteUnpaidPayments = () => {
    deleteUnpaidPayments()
  }

  // const handledeleteClassPayment = (id: number) => {
  //   deleteMutation(id)
  // }

  const tableData = payments

  const totalPage = resPayments?.data?.data?.totalPage || 1

  const handleChangePage = (newPage: number) => {
    setPage(newPage)
  }

  const [isOpen, setIsOpen] = useState(false)
  const [rowData, setRowData] = useState<IClassPayment | null>(null)

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, sortBy, filterBy])

  const [cooldown, setCooldown] = useState(false)

  const handleReload = () => {
    if (cooldown) return // nếu còn cooldown thì không cho bấm

    queryClient.invalidateQueries({ queryKey: ['payments'] })
    setCooldown(true)

    // bật cooldown 5 giây
    setTimeout(() => {
      setCooldown(false)
    }, 5000)
  }

  return (
    <>
      <div className="bg-gray-1 min-h-screen pb-6">
        <div className="relative flex w-full">
          <main className="mb-6 w-full p-6">
            {/* Title */}
            <div className="mb-4">
              <h1 className="mb-4 text-center text-xl font-semibold text-gray-800">Danh sách thanh toán lớp học</h1>
            </div>

            <div className="mb-6 rounded-2xl bg-white p-6 shadow-md">
              {/* Search and Actions Bar */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {/* Search Field */}
                <div className="lg:col-span-1">
                  <label className="mb-2 block text-sm font-medium text-gray-700">Tìm kiếm</label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
                      <Input
                        placeholder={`Tìm học viên theo ${searchBy === 'fullName' ? 'Tên' : searchBy === 'phone' ? 'Số điện thoại' : ''}`}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="border-gray-300 bg-white pl-10"
                      />
                    </div>
                    <Select
                      value={searchBy}
                      onValueChange={(val: 'fullName' | 'phone') => setSearchBy(val)}
                    >
                      <SelectTrigger className="w-20 border-gray-300 bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fullName">Tên</SelectItem>
                        <SelectItem value="phone">Số điện thoại</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Payment Status Filter */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">Trạng thái thanh toán</label>
                  <Select value={filterBy} onValueChange={setFilterBy}>
                    <SelectTrigger className="w-full border-gray-300 bg-white">
                      <SelectValue placeholder="Chọn trạng thái" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tất cả</SelectItem>
                      <SelectItem value="is_paid">Đã thanh toán</SelectItem>
                      <SelectItem value="is_not_paid">Chưa thanh toán</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Sort By */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">Sắp xếp theo</label>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-full border-gray-300 bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest_create_at">Mới nhất</SelectItem>
                      <SelectItem value="oldest_create_at">Cũ nhất</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="mb-6 flex w-full items-center justify-between gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" onClick={handleReload} disabled={cooldown || isFetching}>
                      {cooldown ? (
                        <RotateCcw className="h-4 w-4" />
                      ) : isFetching ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <RotateCcw className="h-4 w-4" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">
                    {cooldown ? `Vui lòng đợi 5s` : isFetching ? 'Đang tải...' : 'Tải lại'}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <Tooltip>
                <DeleteConfirm
                  deleteFn={() => handleDeleteUnpaidPayments()}
                  title="Xóa đơn chưa thanh toán sau 3 ngày"
                  description="Bạn có chắc chắn muốn xóa các đơn đăng ký chưa thanh toán sau 3 ngày?"
                  confirmText="Xóa"
                  disabled={isDeletingUnpaidPayments}
                >
                  <TooltipTrigger asChild>
                    <Button>
                      <Trash2 />
                      Xóa đơn chưa thanh toán
                    </Button>
                  </TooltipTrigger>
                </DeleteConfirm>
                <TooltipContent>
                  <p>Xóa đơn chưa thanh toán sau 3 ngày</p>
                </TooltipContent>
              </Tooltip>
            </div>

            {isFetching && (
              <div className="flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                <p>Đang tải dữ liệu...</p>
              </div>
            )}

            {/* Table Wrapper */}
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-md">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1200px] text-sm">
                  {/* Table Head */}
                  <thead className="bg-table-header border-b border-gray-200 text-slate-700">
                    <tr>
                      <th className="bg-table-header sticky left-0 z-10 w-16 px-4 py-3 text-left font-semibold shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">
                        STT
                      </th>
                      <th className="bg-table-header sticky left-14 z-10 min-w-[150px] px-4 py-3 text-left font-semibold shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">
                        Họ và tên
                      </th>
                      <th className="px-4 py-3 text-left font-semibold">Email</th>
                      <th className="px-4 py-3 text-left font-semibold">Mã đơn</th>
                      <th className="py-3 text-left font-semibold">Số lớp</th>
                      <th className="px-4 py-3 text-left font-semibold">Số tiền phải trả</th>
                      <th className="px-4 py-3 text-left font-semibold">Số tiền đã trả</th>
                      <th className="px-4 py-3 text-left font-semibold">Trạng thái</th>
                      <th className="px-4 py-3 text-left font-semibold">Đăng ký lúc</th>
                      <th className="px-4 py-3 text-left font-semibold">Số điện thoại</th>
                      <th className="px-4 py-3 text-left font-semibold">Người hướng dẫn</th>
                      <th className="bg-table-header sticky right-0 z-10 px-4 py-3 text-left font-semibold shadow-[-2px_0_5px_-2px_rgba(0,0,0,0.06)]">
                        Thao tác
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {/* Loading State */}
                    {isLoading && (
                      <tr>
                        <td colSpan={10} className="p-16 text-center text-slate-500">
                          <div className="flex items-center justify-center gap-2">
                            <Loader2 className="h-5 w-5 animate-spin" />
                            <p>Đang tải dữ liệu...</p>
                          </div>
                        </td>
                      </tr>
                    )}
                    {/* Empty State */}
                    {!isLoading && (!tableData || tableData.length === 0) && (
                      <tr>
                        <td colSpan={10} className="p-16 text-center text-slate-500">
                          <p>Không có dữ liệu</p>
                        </td>
                      </tr>
                    )}
                    {/* Data Rows */}
                    {!isLoading &&
                      tableData &&
                      tableData.length > 0 &&
                      tableData.map((row: IClassPayment, index: number) => (
                        <tr
                          key={row.id}
                          className="group border-b border-gray-200/75 last:border-none hover:bg-sky-100/70"
                        >
                          {/* STT */}
                          <td className="sticky left-0 z-10 w-16 bg-white px-4 py-3 text-slate-700 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)] group-hover:bg-sky-100/70">
                            {(page - 1) * ROW_PER_PAGE + index + 1}
                          </td>
                          {/* Họ và tên */}
                          <td className="sticky left-14 z-10 min-w-[150px] bg-white px-4 py-3 font-medium text-slate-800 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)] group-hover:bg-sky-100/70">
                            {row.fullName}
                          </td>
                          <td className="min-w-[150px] px-4 py-3 text-slate-600">{row.email}</td>

                          {/* Mã đơn */}
                          <td className="min-w-[150px] px-4 py-3 font-medium text-slate-700">{row.order?.code}</td>
                          {/* Số lớp */}
                          <td className="min-w-[50px] py-3 text-center font-medium text-slate-700">
                            {row.classRegistrationsOnClasses?.length || <span className="text-slate-400">0</span>}
                          </td>
                          {/* Số tiền phải trả */}
                          <td className="min-w-[150px] px-4 py-3 text-slate-600">
                            {row.order?.fee?.toLocaleString('vi-VN')} VND
                          </td>
                          {/* Số tiền đã trả */}
                          <td className="min-w-[150px] px-4 py-3 text-slate-600">
                            {row.order?.paidAmount ? `${row.order.paidAmount.toLocaleString('vi-VN')} VND` : '0 VND'}
                          </td>
                          {/* Trạng thái */}
                          <td className="min-w-[150px] px-4 py-3">
                            <span
                              className={`rounded-full px-2 py-1 text-xs ${
                                row.order?.isPaid ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                              }`}
                            >
                              {row.order?.isPaid ? 'Đã thanh toán' : 'Chưa thanh toán'}
                            </span>
                          </td>
                          {/* Đăng ký lúc */}
                          <td className="min-w-[200px] px-4 py-3 text-slate-600">
                            {dayjs(row.createdAt).format('DD/MM/YYYY - HH:mm:ss')}
                          </td>
                          {/* Email */}
                          {/* Số điện thoại */}
                          <td className="min-w-[150px] px-4 py-3 text-slate-600">{row.phone}</td>
                          {/* Người hướng dẫn */}
                          <td className="min-w-[150px] px-4 py-3 text-slate-600">
                            {row.referralSource?.referralName || <span className="text-slate-400">—</span>}
                          </td>
                          {/* Thao tác */}
                          <td className="sticky right-0 z-10 px-4 py-3 shadow-[-2px_0_5px_-2px_rgba(0,0,0,0.06)] group-hover:bg-sky-100/70 odd:bg-white even:bg-slate-50">
                            <div className="flex items-center gap-1">
                              <TooltipProvider>
                                {row.order?.isPaid !== true ? (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-8 w-8 p-1"
                                        onClick={() => {
                                          setRowData(row)
                                          setIsOpen(true)
                                        }}
                                      >
                                        <Check className="h-4 w-4 text-green-600" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      <p>Xác nhận thanh toán</p>
                                    </TooltipContent>
                                  </Tooltip>
                                ) : null}
                                <Tooltip>
                                  <PaymentDetailDialog
                                    row={row}
                                    trigger={
                                      <TooltipTrigger asChild>
                                        <Button variant="ghost" size="sm" className="h-8 w-8 p-1">
                                          <Eye className="h-4 w-4" />
                                        </Button>
                                      </TooltipTrigger>
                                    }
                                  />
                                  <TooltipContent>
                                    <p>Xem chi tiết</p>
                                  </TooltipContent>
                                </Tooltip>
                                {/* <Tooltip>
                                  <DeleteConfirm
                                    deleteFn={() => handledeleteClassPayment(row.id)}
                                    title="Xóa thanh toán"
                                    description="Bạn có chắc chắn muốn xóa thanh toán này?"
                                    confirmText="Xóa"
                                    disabled={isDeleting}
                                  >
                                    <TooltipTrigger asChild>
                                      <Button variant="ghost" size="sm" className="h-8 w-8 p-1">
                                        <Trash2 className="h-4 w-4 text-red-600" />
                                      </Button>
                                    </TooltipTrigger>
                                  </DeleteConfirm>
                                  <TooltipContent>
                                    <p>Xóa thanh toán</p>
                                  </TooltipContent>
                                </Tooltip> */}
                              </TooltipProvider>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </main>
          <PaginationWithLinks
            className="absolute bottom-0"
            page={page}
            handleChangePage={handleChangePage}
            pageSize={ROW_PER_PAGE}
            totalCount={totalPage * ROW_PER_PAGE}
          />
        </div>

        <PaymentConfirmDialog
          row={rowData}
          trigger={
            <Button type="submit" variant="ghost" size="sm" className="h-8 w-8 p-1">
              <Check className="h-4 w-4" />
            </Button>
          }
          confirmFn={(code: string, paidAmount: number) => handleConfirmPayment(code, paidAmount)}
          title="Xác nhận thanh toán"
          open={isOpen}
          onOpenChange={setIsOpen}
        />
      </div>
    </>
  )
}

export default ClassPayment
