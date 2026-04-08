import { Eye, Edit, Loader2, CirclePlay, CirclePause } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useNavigate } from 'react-router'
import DeleteConfirm from '@/components/Common/DeleteConfirm'
import { PaginationWithLinks } from '@/components/ui/pagination-with-links'
import { useState, useEffect } from 'react'
import { TooltipContent, Tooltip, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'
import { getExamLocations, getExamSessions, updateExamSessionStatus } from '@/services/exam.service'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { AxiosError } from 'axios'
import { IExamLocation, IExamSession } from '@/types'
import Tag from '@/components/Common/Tag'
import DatePicker from '@/components/Common/DatePicker'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
dayjs.extend(utc)
import instance from '@/api/instance'

export default function Exams() {
  const ROW_PER_PAGE = 10
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [sortBy, setSortBy] = useState('date_desc')
  const [filterBy, setFilterBy] = useState('All')
  const [daySelected, setDaySelected] = useState<string | undefined>(undefined)
  const [selectedExamLocationId, setSelectedExamLocationId] = useState<number | undefined>(undefined)

  const { data: resExams, isLoading } = useQuery({
    queryKey: ['exams', page, sortBy, filterBy],
    queryFn: () =>
      getExamSessions({
        page,
        limit: ROW_PER_PAGE,
        sortBy,
        examLocationId: filterBy === 'All' ? '' : filterBy,
      }),
    refetchOnWindowFocus: false,
  })

  const exams = resExams?.data?.data?.data || []
  const totalPage = resExams?.data?.data?.totalPage || 1

  const handleChangePage = (newPage: number) => {
    setPage(newPage)
  }

  const queryClient = useQueryClient()

  const { mutate: updateExamSessionStatusFn } = useMutation({
    mutationFn: ({ id, isAvailable }: { id: number; isAvailable: boolean }) => updateExamSessionStatus(id, isAvailable),
    onSuccess: () => {
      toast.success('Cập nhật trạng thái ca thi thành công')
      queryClient.invalidateQueries({ queryKey: ['exams'] })
    },
    onError: (error: AxiosError<{ message: string }>) => {
      if (error instanceof AxiosError) {
        toast.error('Cập nhật trạng thái ca thi thất bại', {
          description: error.response?.data?.message || 'Có lỗi xảy ra',
        })
      } else {
        toast.error('Cập nhật trạng thái ca thi thất bại', {
          description: 'Vui lòng thử lại sau',
        })
      }
    },
  })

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
          examLocationId: selectedExamLocationId === 0 ? undefined : selectedExamLocationId,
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
      console.error('Download error:', error)
      toast.error('Không thể tải file, vui lòng thử lại!')
    }
  }

  return (
    <div className="bg-gray-1 min-h-screen pb-6">
      <div className="flex w-full">
        <main className="w-full flex-1 p-6">
          {/* Search and Actions Bar */}
          <div className="mb-6 rounded-2xl bg-white p-6 shadow-md">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <h2 className="text-lg font-medium">Danh sách ca thi</h2>
              <div className="relative flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <Select value={filterBy} onValueChange={(value) => setFilterBy(value)}>
                  <SelectTrigger className="w-full border-[#c8c8c8] bg-white md:w-40">
                    <SelectValue placeholder="Lọc theo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">Tất cả khu vực</SelectItem>
                    {examLocations.map((location: IExamLocation) => (
                      <SelectItem key={location.id} value={location.id.toString()}>
                        {location.city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={(value) => setSortBy(value)}>
                  <SelectTrigger className="w-full border-[#c8c8c8] bg-white md:w-36">
                    <SelectValue placeholder="Sắp xếp theo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date_desc">Mới nhất</SelectItem>
                    <SelectItem value="date_asc">Cũ nhất</SelectItem>
                  </SelectContent>
                </Select>
                <Button onClick={() => navigate('/ca-thi/them-ca-thi')}>Tạo ca thi</Button>
              </div>
            </div>
          </div>

          <div className="mb-6 flex flex-wrap items-center justify-end gap-2 pb-4">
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
                      : examLocations.find((location: IExamLocation) => location.id === selectedExamLocationId)?.city}
                    {'  '}
                    trong ngày thi {daySelected ? dayjs.utc(daySelected).format('DD/MM/YYYY') : ''}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          {/* Table Wrapper */}
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-md">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-sm">
                {/* Table Head */}
                <thead className="bg-table-header border-b border-gray-200 text-slate-700">
                  <tr>
                    <th className="bg-table-header sticky left-0 z-10 w-16 px-4 py-3 text-left font-semibold shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">
                      STT
                    </th>
                    <th className="bg-table-header sticky left-16 z-10 min-w-[90px] px-4 py-3 text-left font-semibold shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">
                      Ca thi
                    </th>
                    <th className="px-4 py-3 text-left font-semibold">Ngày thi</th>
                    <th className="px-4 py-3 text-left font-semibold">Thời gian thi</th>
                    <th className="px-4 py-3 text-left font-semibold">Khu vực thi</th>
                    <th className="px-4 py-3 text-left font-semibold">Sức chứa</th>
                    <th className="px-4 py-3 text-left font-semibold">Trạng thái</th>
                    <th className="bg-table-header sticky right-0 z-10 px-4 py-3 text-left font-semibold shadow-[-2px_0_5px_-2px_rgba(0,0,0,0.06)]">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                {/* Table Body */}
                <tbody>
                  {/* Loading State */}
                  {isLoading && (
                    <tr>
                      <td colSpan={8} className="p-16 text-center text-slate-500">
                        <div className="flex items-center justify-center gap-2">
                          <Loader2 className="h-5 w-5 animate-spin" />
                          <p>Đang tải dữ liệu...</p>
                        </div>
                      </td>
                    </tr>
                  )}
                  {/* Empty State */}
                  {!isLoading && exams.length === 0 && (
                    <tr>
                      <td colSpan={8} className="p-16 text-center text-slate-500">
                        <p>Không có dữ liệu</p>
                      </td>
                    </tr>
                  )}
                  {/* Data Rows */}
                  {exams?.map((row: IExamSession, index: number) => {
                    const startDate = row.startTime.split('T')[0]
                    const startTimeString = row.startTime.split('T')[1].slice(0, 5)
                    const endTimeString = row.endTime.split('T')[1].slice(0, 5)

                    return (
                      <tr
                        key={index}
                        className="group border-b border-gray-200/75 last:border-none hover:bg-sky-100/70"
                      >
                        {/* STT */}
                        <td className="sticky left-0 z-10 w-16 bg-white px-4 py-3 text-slate-700 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">
                          {(page - 1) * ROW_PER_PAGE + index + 1}
                        </td>
                        {/* Ca thi */}
                        <td className="sticky left-16 z-10 min-w-[90px] bg-white px-4 py-3 font-medium text-slate-800 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">
                          Ca {row.slot}
                        </td>
                        {/* Ngày thi */}
                        <td className="px-4 py-3 text-slate-600">{startDate}</td>
                        {/* Thời gian thi */}
                        <td className="px-4 py-3 text-slate-600">
                          {startTimeString} - {endTimeString}
                        </td>
                        {/* Khu vực thi */}
                        <td className="px-4 py-3 text-slate-600">
                          {row.examLocation?.city || <span className="text-slate-400">Chưa cập nhật</span>}
                        </td>
                        {/* Sức chứa */}
                        <td className="px-4 py-3 text-center font-medium text-slate-700">
                          {row.capacity || <span className="text-slate-400">N/A</span>}
                        </td>
                        {/* Trạng thái */}
                        <td className="px-4 py-3">
                          <Tag
                            name={row.isAvailable ? 'Đang mở' : 'Đã khóa'}
                            variant={row.isAvailable ? 'default' : 'warning'}
                          />
                        </td>
                        {/* Thao tác */}
                        <td className="sticky right-0 z-10 px-4 py-3 shadow-[-2px_0_5px_-2px_rgba(0,0,0,0.06)] group-hover:bg-sky-100/70 odd:bg-white even:bg-slate-50">
                          <div className="flex items-center gap-1">
                            <TooltipProvider>
                              {/* Xem chi tiết */}
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-1"
                                    onClick={() => navigate(`/ca-thi/${row.id}/thi-sinh`)}
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Xem danh sách thí sinh</p>
                                </TooltipContent>
                              </Tooltip>
                              {/* Chỉnh sửa */}
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-1"
                                    onClick={() => navigate(`/ca-thi/${row.id}/chinh-sua-ca-thi`)}
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Chỉnh sửa ca thi</p>
                                </TooltipContent>
                              </Tooltip>
                              {/* Khóa/Mở ca thi */}
                              <Tooltip>
                                <DeleteConfirm
                                  deleteFn={() =>
                                    updateExamSessionStatusFn({
                                      id: row.id,
                                      isAvailable: !row.isAvailable,
                                    })
                                  }
                                  title={row.isAvailable ? 'Khóa ca thi' : 'Mở ca thi'}
                                  description={
                                    row.isAvailable
                                      ? 'Bạn có chắc chắn muốn khóa ca thi này không? Thí sinh sẽ không thể đăng ký ca thi này nữa.'
                                      : 'Bạn có chắc chắn muốn mở lại ca thi này không? Thí sinh sẽ có thể đăng ký ca thi này.'
                                  }
                                  variant={row.isAvailable ? 'destructive' : 'default'}
                                  confirmText={row.isAvailable ? 'Xác nhận khóa' : 'Xác nhận mở'}
                                >
                                  <TooltipTrigger asChild>
                                    <Button variant="ghost" size="sm" className="h-8 w-8 p-1">
                                      {row.isAvailable ? (
                                        <CirclePause className="h-4 w-4" color="#f04438" />
                                      ) : (
                                        <CirclePlay className="h-4 w-4" color="#008000" />
                                      )}
                                    </Button>
                                  </TooltipTrigger>
                                </DeleteConfirm>
                                <TooltipContent>
                                  <p>{row.isAvailable ? 'Khóa ca thi' : 'Mở ca thi'}</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
      <PaginationWithLinks
        className="mt-4"
        page={page}
        handleChangePage={handleChangePage}
        pageSize={ROW_PER_PAGE}
        totalCount={totalPage * ROW_PER_PAGE}
      />
    </div>
  )
}
