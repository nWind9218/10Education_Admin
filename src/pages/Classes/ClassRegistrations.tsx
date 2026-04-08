import { Button } from '@/components/ui/button'
import { PaginationWithLinks } from '@/components/ui/pagination-with-links'
import { Tooltip, TooltipProvider, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { IRegistration } from '@/types'
import { Loader2, Pencil, Search } from 'lucide-react'
import { useParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { getStudentsInClass } from '@/services/class.service'
import { useDebounce } from '@/hooks/debounce'
import { useEffect, useState } from 'react'
import { Input } from '@/components/ui/input'
import ChangeClassDialog from './components/ChangeClassDialog'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
dayjs.extend(utc)

const StudentTable = () => {
  const ROW_PER_PAGE = 10
  const { id } = useParams()
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [selectedRegistration, setSelectedRegistration] = useState<number | null>(null)
  const debouncedSearch = useDebounce(search, 500)

  const [page, setPage] = useState(1)

  // fetch lien tuc
  const { data: res, isLoading } = useQuery({
    queryKey: ['class-registrations', id, page, debouncedSearch],
    enabled: !!id,
    queryFn: () => getStudentsInClass(Number(id), { page, limit: ROW_PER_PAGE, keyword: debouncedSearch }),
    refetchOnWindowFocus: false,
  })

  const registrations = res?.data?.data?.data || []
  const total_page = res?.data?.data?.totalPage || 1

  const handleChangePage = (page: number) => {
    setPage(page)
  }

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch])

  return (
    <>
      {/* Student List Header */}
      <div className="mb-6 rounded-2xl bg-white p-6 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-gray-800">Danh sách học viên đăng ký lớp</h2>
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
              <th className="min-w-[150px] px-4 py-3 text-left">Được biết qua</th>
              <th className="min-w-[180px] px-4 py-3 text-left">Tên trường/Đơn vị</th>
              <th className="min-w-[180px] px-4 py-3 text-left">Địa chỉ</th>
              <th className="bg-table-header sticky right-0 z-10 px-4 py-3 text-left shadow-md">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {/* Loading state */}
            {isLoading && (
              <tr>
                <td colSpan={9} className="py-6 text-center text-sm text-gray-500">
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="text-primary h-4 w-4 animate-spin" />
                    <p>Đang tải dữ liệu...</p>
                  </div>
                </td>
              </tr>
            )}

            {/* Empty state */}
            {!isLoading && registrations?.length === 0 && (
              <tr>
                <td colSpan={9} className="py-6 text-center text-sm text-gray-500">
                  Không có dữ liệu
                </td>
              </tr>
            )}

            {/* Data rows */}
            {registrations?.map((registration: IRegistration, index: number) => {
              return (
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
                  {/* Được biết qua */}
                  <td className="px-4 py-3">{registration.referralSource?.referralName || 'Chưa cập nhật'}</td>
                  {/* Trường/Đơn vị */}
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
                              onClick={() => {
                                setOpen(true)
                                setSelectedRegistration(registration.id)
                              }}
                              variant="ghost"
                              size="sm"
                              className="text-primary hover:bg-primary/10 h-8 w-8 rounded-full p-1"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Thay đổi lớp</p>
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

      {/* Dialog */}
      <ChangeClassDialog
        registrationId={selectedRegistration || null}
        open={open}
        setOpen={setOpen}
        classId={Number(id)}
      />

      {/* Pagination */}
      <PaginationWithLinks
        className="mt-4"
        page={page}
        handleChangePage={handleChangePage}
        pageSize={ROW_PER_PAGE}
        totalCount={total_page * ROW_PER_PAGE}
      />
    </>
  )
}

export default StudentTable
