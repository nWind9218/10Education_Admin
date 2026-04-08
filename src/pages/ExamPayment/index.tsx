import instance from '@/api/instance'
import DatePicker from '@/components/Common/DatePicker'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PaginationWithLinks } from '@/components/ui/pagination-with-links'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useDebounce } from '@/hooks/debounce'
import { getExamLocations } from '@/services/exam.service'
import { confirmPayment, deleteUnpaidExamPayments, getExamPayments } from '@/services/payment.service'
import { IExamLocation, IExamPayment } from '@/types'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import dayjs from 'dayjs'
import { Check, Eye, Loader2, RotateCcw, Search, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { ExamPaymentDetailDialog } from './ExamPaymentDetailDialog'
import { PaymentConfirmDialog } from './PaymentConfirmDialog'
import DeleteConfirm from '@/components/Common/DeleteConfirm'

const ExamPayment = () => {
  const ROW_PER_PAGE = 10
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [sortBy, setSortBy] = useState('newest_create_at')
  const [filterBy, setFilterBy] = useState('all')
  const [daySelected, setDaySelected] = useState<string | undefined>(undefined)
  const [selectedExamLocationId, setSelectedExamLocationId] = useState<number | '0' | undefined>(undefined)

  const [isOpen, setIsOpen] = useState(false)

  const [rowData, setRowData] = useState<IExamPayment | null>(null)
  const [searchBy, setSearchBy] = useState<'fullName' | 'identityNumber' | 'phone'>('fullName') // fullName,identityNumber,phone

  const debouncedSearch = useDebounce(search, 500)

  const {
    data: resPayments,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ['payments', page, debouncedSearch, sortBy, filterBy],
    queryFn: () =>
      getExamPayments({ page, filter: filterBy, sortBy: sortBy, keyword: debouncedSearch, searchBy: searchBy }),
    refetchOnWindowFocus: false,
  })

  const payments = resPayments?.data?.data?.data || []

  const queryClient = useQueryClient()

  // Confirm payment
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

  // Delete payment
  // const { mutate: deleteMutation, isPending: isDeleting } = useMutation({
  //   mutationFn: (id: number) => deleteExamPayment(id),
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
    mutationFn: () => deleteUnpaidExamPayments(),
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
  const handleDeleteUnpaidPayments = () => {
    deleteUnpaidPayments()
  }

  const handleConfirmPayment = (code: string, paidAmount: number) => {
    mutation.mutate({ code, paidAmount })
  }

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

  const tableData = payments

  const totalPage = resPayments?.data?.data?.totalPage || 1

  const handleChangePage = (newPage: number) => {
    setPage(newPage)
  }

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, sortBy, filterBy])

  const { data: resExamLocations } = useQuery({
    queryKey: ['exam-locations'],
    queryFn: () => getExamLocations(),
    refetchOnWindowFocus: false,
  })
  const examLocations = resExamLocations?.data?.data || []

  useEffect(() => {
    setPage(1)
  }, [sortBy, filterBy])

  const handleDownloadFile = async () => {
    if (!daySelected || selectedExamLocationId === undefined) {
      toast.error('Vui lòng chọn ngày và khu vực thi')
      return
    }

    try {
      const response = await instance.get(`exam-registrations/export/paid-registrations`, {
        responseType: 'blob',
        params: {
          daySelected: `${daySelected}T00:00:00.000Z`,
          examLocationId: selectedExamLocationId.toString() !== '0' ? selectedExamLocationId : '',
        },
      })

      const blob = new Blob([response.data], {
        type: response.headers['content-type'], // lấy type backend trả
      })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = response.headers['content-disposition']?.split('filename=')[1] || 'paid-registrations.xlsx'
      a.click()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      if (error instanceof AxiosError) {
        toast.error('Xác nhận thanh toán thất bại', {
          description: error.response?.data?.message || 'Có lỗi xảy ra',
        })
      } else {
        toast.error('Xác nhận thanh toán thất bại', {
          description: 'Vui lòng thử lại sau',
        })
      }
    }
  }

  return (
    <>
      <div className="bg-gray-1 min-h-screen pb-6">
        <div className="relative mb-6 flex w-full">
          <main className="w-full flex-1 p-6">
            {/* Title */}
            <div className="mb-4">
              <h1 className="mb-4 text-center text-xl font-semibold text-gray-800">Danh sách thanh toán ca thi</h1>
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
                        placeholder={`Tìm thí sinh theo ${searchBy === 'fullName' ? 'Tên' : searchBy === 'identityNumber' ? 'Số CCCD' : searchBy === 'phone' ? 'Số điện thoại' : ''}`}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="border-gray-300 bg-white pl-10"
                      />
                    </div>
                    <Select
                      value={searchBy}
                      onValueChange={(val: 'fullName' | 'identityNumber' | 'phone') => setSearchBy(val)}
                    >
                      <SelectTrigger className="w-20 border-gray-300 bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fullName">Tên</SelectItem>
                        <SelectItem value="identityNumber">Số CCCD</SelectItem>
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

            <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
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
                </TooltipProvider>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2">
                <Select
                  value={selectedExamLocationId?.toString()}
                  onValueChange={(value) => setSelectedExamLocationId(Number(value))}
                >
                  <SelectTrigger className="w-full border-[#c8c8c8] bg-white md:w-40">
                    <SelectValue placeholder="Khu vực thi" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem key={'all'} value={'0'}>
                      Tất cả khu vực
                    </SelectItem>
                    {examLocations.map((location: IExamLocation) => (
                      <SelectItem key={location.id} value={location.id.toString()}>
                        {location.city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <DatePicker
                  minDate={new Date('2025-01-01')}
                  value={daySelected}
                  onChange={(date) => setDaySelected(date)}
                />
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button onClick={handleDownloadFile}>
                        Xuất excel tại{'  '}
                        {selectedExamLocationId !== undefined && selectedExamLocationId.toString() === '0'
                          ? 'tất cả khu vực '
                          : examLocations.find((location: IExamLocation) => location.id === selectedExamLocationId)
                              ?.city}{' '}
                        trong ngày thi {daySelected ? dayjs.utc(daySelected).format('DD/MM/YYYY') : ''}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>
                        Xuất ra file excel đăng ký thi tại{'  '}
                        {selectedExamLocationId !== undefined && selectedExamLocationId.toString() === '0'
                          ? 'tất cả khu vực '
                          : examLocations.find((location: IExamLocation) => location.id === selectedExamLocationId)
                              ?.city}
                        {'  '}
                        trong ngày thi {daySelected ? dayjs.utc(daySelected).format('DD/MM/YYYY') : ''}
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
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
                        Tên thí sinh
                      </th>
                      <th className="px-4 py-3 text-left font-semibold">Email</th>
                      <th className="py-3 text-left font-semibold">Mã đơn</th>
                      <th className="py-3 text-left font-semibold">Số ca thi</th>
                      <th className="px-4 py-3 text-left font-semibold">Số tiền phải trả</th>
                      <th className="px-4 py-3 text-left font-semibold">Số tiền đã trả</th>
                      <th className="px-4 py-3 text-left font-semibold">Trạng thái</th>
                      <th className="px-4 py-3 text-left font-semibold">Đăng ký lúc</th>
                      <th className="px-4 py-3 text-left font-semibold">Số điện thoại</th>
                      <th className="px-4 py-3 text-left font-semibold">CCCD/CMND</th>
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
                      tableData.map((row: IExamPayment, index: number) => (
                        <tr
                          key={row.id}
                          className="group border-b border-gray-200/75 last:border-none hover:bg-sky-100/70"
                        >
                          {/* STT */}
                          <td className="sticky left-0 z-10 w-16 bg-white px-4 py-3 text-slate-700 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)] group-hover:bg-sky-100/70">
                            {(page - 1) * ROW_PER_PAGE + index + 1}
                          </td>
                          {/* Tên thí sinh */}
                          <td className="sticky left-14 z-10 min-w-[150px] bg-white px-4 py-3 font-medium text-slate-800 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)] group-hover:bg-sky-100/70">
                            {row.fullName}
                          </td>
                          <td className="min-w-[150px] px-4 py-3 text-slate-600">{row.email}</td>
                          {/* Mã đơn */}
                          <td className="min-w-[150px] py-3 font-medium text-slate-700">{row.order?.code}</td>
                          {/* Số ca thi */}
                          <td className="min-w-[60px] py-3 text-center font-medium text-slate-700">
                            {row.examRegistrationsOnSessions?.length || <span className="text-slate-400">0</span>}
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
                          {/* CCCD/CMND */}
                          <td className="min-w-[150px] px-4 py-3 text-slate-600">{row.identityNumber}</td>
                          {/* Thao tác */}
                          <td className="sticky right-0 z-10 px-4 py-3 shadow-[-2px_0_5px_-2px_rgba(0,0,0,0.06)] group-hover:bg-sky-100/70 odd:bg-white even:bg-slate-50">
                            <div className="flex items-center gap-1">
                              <TooltipProvider>
                                {row.order?.isPaid !== true && (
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
                                )}

                                <Tooltip>
                                  <ExamPaymentDetailDialog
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
                                {/* {row.order?.isPaid !== true && (
                                  <Tooltip>
                                    <DeleteConfirm
                                      deleteFn={() => handledeleteExamPayment(row.id)}
                                      title="Xóa thanh toán"
                                      confirmText="Xóa"
                                      description="Bạn có chắc chắn muốn xóa thanh toán này?"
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
                                  </Tooltip>
                                )} */}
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
            className="absolute -bottom-6 mt-4"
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
        ></PaymentConfirmDialog>
      </div>
    </>
  )
}

export default ExamPayment
