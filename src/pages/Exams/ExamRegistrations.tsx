import { Button } from '@/components/ui/button'
import { PaginationWithLinks } from '@/components/ui/pagination-with-links'
import { Tooltip, TooltipProvider, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { IExamRegistration, IExamSession } from '@/types'
import { ChevronLeft, Pencil, Search } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { getAvailableExamSessions, getExamLocations, getExamRegistrations } from '@/services/exam.service'
import { useDebounce } from '@/hooks/debounce'
import { useEffect, useMemo, useState } from 'react'
import { Input } from '@/components/ui/input'
import ChangeExamDialog from './components/ChangeExamDialog'
import LoadingTable from '@/components/Common/LoadingTable'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
dayjs.extend(utc)

const ExamRegistrations = () => {
  const ROW_PER_PAGE = 10
  const { id } = useParams()
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  const debouncedSearch = useDebounce(search, 500)

  const [page, setPage] = useState(1)

  const { data: resExamRegistrations, isLoading } = useQuery({
    queryKey: ['exam-registrations', id, page, debouncedSearch],
    enabled: !!id,
    queryFn: () => getExamRegistrations(Number(id), { page, limit: ROW_PER_PAGE, keyword: debouncedSearch }),
    refetchOnWindowFocus: false,
  })

  const [open, setOpen] = useState(false)
  const [selectedRegistration, setSelectedRegistration] = useState<number | null>(null)

  const { data: resAvailableExams } = useQuery({
    queryKey: ['available-exams'],
    queryFn: () => getAvailableExamSessions(),
    enabled: open,
    refetchOnWindowFocus: false,
  })
  const { data: resExamLocations } = useQuery({
    queryKey: ['exam-locations'],
    queryFn: () => getExamLocations(),
    enabled: open,
    refetchOnWindowFocus: false,
  })

  const examLocations = resExamLocations?.data?.data || []

  const examRegistrations = resExamRegistrations?.data?.data?.data || []

  const total_page = resExamRegistrations?.data?.data?.totalPage || 1

  const availableExamSessions = resAvailableExams?.data?.data || []

  const filteredAvailableExams = useMemo(() => {
    return availableExamSessions.filter((exam: IExamSession) => exam.id !== Number(id))
  }, [availableExamSessions, id])

  const handleChangePage = (page: number) => {
    setPage(page)
  }

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch])

  return (
    <div className="p-6">
      <div>
        <Button
          onClick={() => navigate(-1)}
          variant="outline"
          className="mb-4 flex cursor-pointer items-center rounded-xl p-5"
        >
          <ChevronLeft className="rounded-full" />
          Quay lại
        </Button>
      </div>
      {/* Student List Header */}
      <div className="mb-6 rounded-2xl bg-white p-6 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-gray-800">Danh sách học viên đăng ký ca thi</h2>
          <div className="relative">
            <Search className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400" size={18} />
            <Input
              placeholder="Tìm theo tên"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="focus:border-primary focus:ring-primary w-64 rounded-xl border-gray-300 pl-10 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="relative overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-md">
        {isLoading ? (
          <LoadingTable />
        ) : (
          <table className="w-full min-w-[1400px] border-collapse">
            <thead className="bg-table-header text-sm font-semibold text-gray-700">
              <tr>
                <th className="bg-table-header sticky left-0 z-10 w-16 px-4 py-3 text-left shadow-md">STT</th>
                <th className="bg-table-header sticky left-15 z-10 min-w-[150px] px-4 py-3 text-left shadow-md">
                  Họ và tên
                </th>
                <th className="min-w-[150px] px-4 py-3 text-left">Email</th>
                <th className="min-w-[120px] px-4 py-3 text-left">Ngày sinh</th>
                <th className="min-w-[150px] px-4 py-3 text-left">Số điện thoại</th>
                <th className="min-w-[100px] px-4 py-3 text-left">Giới tính</th>
                <th className="min-w-[150px] px-4 py-3 text-left">CMND/CCCD</th>
                <th className="min-w-[150px] px-4 py-3 text-left">Người hướng dẫn</th>
                <th className="min-w-[150px] px-4 py-3 text-left">Trường/Đơn vị</th>
                <th className="min-w-[100px] px-4 py-3 text-left">Địa chỉ</th>
                <th className="bg-table-header sticky right-0 z-10 px-4 py-3 text-left shadow-md">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {examRegistrations?.map((registration: IExamRegistration, index: number) => (
                <tr
                  key={index}
                  className="group border-b border-gray-100 text-sm text-gray-700 transition-colors hover:bg-gray-50"
                >
                  {/* STT */}
                  <td className="sticky left-0 z-10 w-16 bg-white px-4 py-3 shadow-md">{index + 1}</td>
                  {/* Họ và tên */}
                  <td className="sticky left-15 z-10 min-w-[150px] bg-white px-4 py-3 font-medium text-gray-900 shadow-md">
                    {registration.fullName}
                  </td>
                  {/* Email */}
                  <td className="px-4 py-3">{registration.email}</td>
                  {/* Ngày sinh */}
                  <td className="px-4 py-3">
                    {registration.dateOfBirth
                      ? dayjs.utc(registration.dateOfBirth).format('DD/MM/YYYY')
                      : 'Chưa cập nhật'}
                  </td>
                  {/* SĐT */}
                  <td className="px-4 py-3">{registration.phone || 'Chưa cập nhật'}</td>
                  {/* Giới tính */}
                  <td className="px-4 py-3">{registration.gender === 'MALE' ? 'Nam' : 'Nữ'}</td>
                  {/* CMND */}
                  <td className="px-4 py-3">{registration.identityNumber || 'Chưa cập nhật'}</td>
                  {/* Người hướng dẫn */}
                  <td className="truncate px-4 py-3">{registration.examSupporter?.supporterName || 'Chưa cập nhật'}</td>
                  {/* Trường */}
                  <td className="truncate px-4 py-3">{registration.organization || 'Chưa cập nhật'}</td>
                  {/* Địa chỉ */}
                  <td className="truncate px-4 py-3">{registration.address || 'Chưa cập nhật'}</td>
                  {/* Thao tác */}
                  <td className="sticky right-0 z-10 bg-white px-4 py-3 shadow-md">
                    <div className="flex items-center gap-2">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-primary hover:bg-primary/10 h-8 w-8 rounded-full p-1"
                              onClick={() => {
                                setOpen(true)
                                setSelectedRegistration(registration.id)
                              }}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Thay đổi ca thi</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ChangeExamDialog
        registrationId={selectedRegistration || null}
        examId={Number(id) || null}
        open={open}
        setOpen={setOpen}
        examSessions={filteredAvailableExams || []}
        examLocations={examLocations}
      />

      <PaginationWithLinks
        className="mt-4"
        page={page}
        handleChangePage={handleChangePage}
        pageSize={ROW_PER_PAGE}
        totalCount={total_page * ROW_PER_PAGE}
      />
    </div>
  )
}

export default ExamRegistrations
