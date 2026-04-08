import instance from '@/api/instance'
import DatePicker from '@/components/Common/DatePicker'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PaginationWithLinks } from '@/components/ui/pagination-with-links'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useDebounce } from '@/hooks/debounce'
import { getAllOrders } from '@/services/payment.service'
import { IOrderPayment } from '@/types'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import dayjs from 'dayjs'
import { Loader2, RotateCcw, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import utc from 'dayjs/plugin/utc'
dayjs.extend(utc)

const OrderPayment = () => {
  const ROW_PER_PAGE = 10
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [startDate, setStartDate] = useState<string | undefined>(undefined)
  const [endDate, setEndDate] = useState<string | undefined>(undefined)

  const debouncedSearch = useDebounce(search, 500)
  const {
    data: resPayments,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ['payments', page, debouncedSearch],
    queryFn: () => getAllOrders({ page, code: debouncedSearch }),
    refetchOnWindowFocus: false,
  })

  const payments = resPayments?.data?.data?.data || []

  const queryClient = useQueryClient()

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

  const totalPage = resPayments?.data?.data?.totalPages || 1

  const handleChangePage = (newPage: number) => {
    setPage(newPage)
  }

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch])

  const handleDownloadFile = async () => {
    if (!startDate) {
      toast.error('Vui lòng chọn ngày bắt đầu')
      return
    }

    if (!endDate) {
      toast.error('Vui lòng chọn ngày kết thúc')
      return
    }

    // Validate: endDate phải >= startDate
    if (dayjs(endDate).isBefore(dayjs(startDate))) {
      toast.error('Ngày kết thúc phải sau hoặc bằng ngày bắt đầu')
      return
    }

    const startDateIso = dayjs(startDate).toISOString()
    const endDateIso = dayjs(endDate).toISOString()

    try {
      const response = await instance.get(`orders/export/excel/paid-orders`, {
        responseType: 'blob',
        params: {
          startDate: startDateIso,
          endDate: endDateIso,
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
        toast.error('Xuất excel thất bại', {
          description: error.response?.data?.message || 'Có lỗi xảy ra',
        })
      } else {
        toast.error('Xuất excel thất bại', {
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
              <h1 className="mb-4 text-center text-xl font-semibold text-gray-800">Danh sách thanh toán</h1>
            </div>

            <div className="mb-6 rounded-2xl bg-white p-6 shadow-md">
              {/* Search and Actions Bar */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                {/* Search Field */}
                <div className="lg:col-span-1">
                  <label className="mb-2 block text-sm font-medium text-gray-700">Tìm kiếm</label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
                      <Input
                        placeholder={`Tìm thí sinh theo Mã đơn`}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="border-gray-300 bg-white pl-10"
                      />
                    </div>
                  </div>
                </div>

                {/* Payment Status Filter */}
                <div className="lg:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-gray-700">Xuất thanh toán</label>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-2">
                      <DatePicker
                        className="w-full"
                        minDate={new Date('2025-01-01')}
                        value={startDate}
                        onChange={(date) => setStartDate(date)}
                        placeholder="Từ ngày"
                      />
                      <span className="text-gray-500">-</span>
                      <DatePicker
                        className="w-full"
                        minDate={new Date('2025-01-01')}
                        value={endDate}
                        onChange={(date) => setEndDate(date)}
                        placeholder="Đến ngày"
                      />
                    </div>
                    <Button onClick={handleDownloadFile}>
                      Xuất excel thanh toán
                      {startDate && endDate
                        ? ` (${dayjs.utc(startDate).format('DD/MM/YYYY')} - ${dayjs.utc(endDate).format('DD/MM/YYYY')})`
                        : ''}
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-6 flex items-center justify-between">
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
                      <th className="bg-table-header sticky z-10 min-w-[200px] px-4 py-3 text-left font-semibold shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">
                        Tên thí sinh
                      </th>
                      <th className="px-4 py-3 text-left font-semibold">Email</th>
                      <th className="py-3 text-left font-semibold">Mã đơn</th>
                      <th className="px-4 py-3 text-left font-semibold">Loại đơn</th>
                      <th className="px-4 py-3 text-left font-semibold">Trạng thái</th>
                      <th className="px-4 py-3 text-left font-semibold">Đăng ký lúc</th>
                      <th className="px-4 py-3 text-left font-semibold">CCCD/CMND</th>
                      <th className="px-4 py-3 text-left font-semibold">Ngày sinh</th>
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
                      tableData.map((row: IOrderPayment) => (
                        <tr
                          key={row.code}
                          className="group border-b border-gray-200/75 last:border-none hover:bg-sky-100/70"
                        >
                          {/* Tên thí sinh */}
                          <td className="bg -white sticky z-10 min-w-[200px] px-4 py-3 font-medium text-slate-800 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)] group-hover:bg-sky-100/70">
                            {row.full_name}
                          </td>
                          <td className="min-w-[150px] px-4 py-3 text-slate-600">{row.email || '-'}</td>
                          {/* Mã đơn */}
                          <td className="min-w-[150px] py-3 font-medium text-slate-700">{row.code}</td>
                          {/* CCCD/CMND */}
                          <td className="min-w-[100px] px-4 py-3 text-slate-600">
                            {row.type === 'class registration'
                              ? 'Lớp học'
                              : row.type === 'exam registration'
                                ? 'Ca thi'
                                : 'Khác'}
                          </td>
                          {/* Trạng thái */}
                          <td className="min-w-[150px] px-4 py-3">
                            <span
                              className={`rounded-full px-2 py-1 text-xs ${
                                row.is_paid ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                              }`}
                            >
                              {row.is_paid ? 'Đã thanh toán' : 'Chưa thanh toán'}
                            </span>
                          </td>
                          {/* Đăng ký lúc */}
                          <td className="min-w-[200px] px-4 py-3 text-slate-600">
                            {row.created_at ? dayjs.utc(row.created_at).format('DD/MM/YYYY - HH:mm:ss') : '-'}
                          </td>
                          {/* CCCD/CMND */}
                          <td className="min-w-[150px] px-4 py-3 text-slate-600">{row.identity_number || '-'}</td>
                          {/* Ngày sinh */}
                          <td className="min-w-[150px] px-4 py-3 text-slate-600">
                            {row.date_of_birth ? dayjs.utc(row.date_of_birth).format('DD/MM/YYYY') : '-'}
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
        {/* 
        <OrderDetailDialog
          row={rowData as IOrderPayment}
          trigger={
            <Button type="submit" variant="ghost" size="sm" className="h-8 w-8 p-1">
              <Check className="h-4 w-4" />
            </Button>
          }
          type={'exam'}
          open={isOpen}
          onOpenChange={setIsOpen}
        ></OrderDetailDialog> */}
      </div>
    </>
  )
}

export default OrderPayment
