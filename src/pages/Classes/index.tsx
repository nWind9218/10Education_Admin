import { CirclePause, CirclePlay, Eye, Loader2, Pencil, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useNavigate } from 'react-router'
import DeleteConfirm from '@/components/Common/DeleteConfirm'
import { getClass, updateClassStatus } from '@/services/class.service'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { TooltipContent, Tooltip, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'
import { PaginationWithLinks } from '@/components/ui/pagination-with-links'
import { useDebounce } from '@/hooks/debounce'
import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { AxiosError } from 'axios'
import { IClass, ISubject } from '@/types'
import { getSubjects } from '@/services/subject.service'
import Tag from '@/components/Common/Tag'

export default function Classes() {
  const ROW_PER_PAGE = 10
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [orderBy, setOrderBy] = useState('')
  const [filterBy, setFilterBy] = useState<string>('All')

  const debouncedSearch = useDebounce(search, 500)

  const { data: res, isLoading } = useQuery({
    queryKey: ['classes', page, debouncedSearch, orderBy, filterBy],
    queryFn: () =>
      getClass({
        page,
        limit: ROW_PER_PAGE,
        keyword: debouncedSearch,
        orderBy,
        subjectId: filterBy === 'All' ? '' : Number(filterBy),
      }),
  })

  const resSubject = useQuery({
    queryKey: ['subjects'],
    queryFn: () => getSubjects(),
  })

  const subjects = resSubject?.data?.data?.data || []

  const queryClient = useQueryClient()

  const { mutate: updateClassStatusFn } = useMutation({
    mutationFn: ({ id, isAvailable }: { id: number; isAvailable: boolean }) => updateClassStatus(id, isAvailable),
    onSuccess: () => {
      toast.success('Cập nhật trạng thái lớp thành công')
      queryClient.invalidateQueries({ queryKey: ['classes'] })
    },
    onError: (error: AxiosError<{ message: string }>) => {
      if (error instanceof AxiosError) {
        toast.error('Cập nhật trạng thái lớp thất bại', {
          description: error.response?.data?.message || 'Có lỗi xảy ra',
        })
      } else {
        toast.error('Cập nhật trạng thái lớp thất bại', {
          description: 'Vui lòng thử lại sau',
        })
      }
    },
  })

  const classes = res?.data?.data?.data || []

  const totalPage = res?.data?.data?.totalPage || 1

  const handleChangePage = (newPage: number) => {
    setPage(newPage)
  }

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, orderBy, filterBy])

  return (
    <div className="bg-gray-1 min-h-screen pb-6">
      <div className="flex w-full">
        <main className="w-full flex-1 p-6">
          {/* Search and Actions Bar */}
          <div className="mb-6 rounded-2xl bg-white p-6 shadow-md">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <h2 className="text-lg font-medium">Danh sách lớp học</h2>
              <div className="relative flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <div className="relative flex items-center gap-2">
                  <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-[#959595]" />
                  <Input
                    placeholder="Tìm tên lớp"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-64 border-[#c8c8c8] bg-white pl-10"
                  />
                </div>
                <Select value={filterBy as string} onValueChange={(value) => setFilterBy(value as string)}>
                  <SelectTrigger className="w-full border-[#c8c8c8] bg-white md:w-40">
                    <SelectValue placeholder="Lọc theo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">Tất cả môn</SelectItem>
                    {subjects?.map((subject: ISubject) => (
                      <SelectItem key={subject.id} value={subject.id.toString()}>
                        {subject.subjectName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={orderBy} onValueChange={setOrderBy}>
                  <SelectTrigger className="w-full border-[#c8c8c8] bg-white md:w-36">
                    <SelectValue placeholder="Sắp xếp theo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="name_asc">Tên lớp A-Z</SelectItem>
                    <SelectItem value="name_desc">Tên lớp Z-A</SelectItem>
                  </SelectContent>
                </Select>
                <Button onClick={() => navigate('/lop-khai-giang/them-lop')}>Thêm lớp</Button>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-md">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-sm">
                <thead className="bg-table-header border-b border-gray-200 text-slate-700">
                  <tr>
                    {/* Cột STT cố định */}
                    <th className="bg-table-header sticky left-0 z-10 w-16 px-4 py-3 text-left font-semibold shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">
                      STT
                    </th>
                    {/* Cột Tên lớp cố định */}
                    <th className="bg-table-header sticky left-16 z-10 min-w-[50px] px-4 py-3 text-left font-semibold shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">
                      Tên lớp
                    </th>
                    <th className="px-4 py-3 text-left font-semibold">Tên môn</th>
                    <th className="px-4 py-3 text-left font-semibold">Tên chứng chỉ</th>
                    <th className="px-4 py-3 text-left font-semibold">Học phí</th>
                    <th className="px-4 py-3 text-left font-semibold">Trạng thái</th>
                    {/* Cột Thao tác cố định */}
                    <th className="bg-table-header sticky right-0 z-10 px-4 py-3 text-left font-semibold shadow-[-2px_0_5px_-2px_rgba(0,0,0,0.06)]">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {/* Trạng thái đang tải */}
                  {isLoading && (
                    <tr>
                      <td colSpan={7} className="p-16 text-center text-slate-500">
                        <div className="flex items-center justify-center gap-2">
                          <Loader2 className="h-5 w-5 animate-spin" />
                          <p>Đang tải dữ liệu...</p>
                        </div>
                      </td>
                    </tr>
                  )}
                  {/* Trạng thái không có dữ liệu */}
                  {!isLoading && classes.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-16 text-center text-slate-500">
                        <p>Không có dữ liệu</p>
                      </td>
                    </tr>
                  )}
                  {/* Hiển thị dữ liệu */}
                  {classes &&
                    classes.length > 0 &&
                    classes?.map((row: IClass, index: number) => (
                      <tr
                        key={index}
                        className="group border-b border-gray-200/75 last:border-none hover:bg-sky-100/70"
                      >
                        {/* STT */}
                        <td className="sticky left-0 z-10 w-16 bg-white px-4 py-3 text-slate-700 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">
                          {(page - 1) * ROW_PER_PAGE + index + 1}
                        </td>
                        {/* Tên lớp */}
                        <td className="sticky left-16 z-10 min-w-[50px] bg-white px-4 py-3 font-medium text-slate-800 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">
                          {row.className}
                        </td>
                        {/* Tên môn */}
                        <td className="px-4 py-3 text-slate-600">
                          {row.subject?.subjectName || <span className="text-slate-400">Chưa cập nhật</span>}
                        </td>
                        {/* Tên chứng chỉ */}
                        <td className="px-4 py-3 text-slate-600">
                          {row.certification?.certificateName || <span className="text-slate-400">Chưa cập nhật</span>}
                        </td>
                        {/* Học phí */}
                        <td className="px-4 py-3 font-medium text-slate-700">
                          {row.fee ? (
                            `${row.fee.toLocaleString('vi-VN')} VND`
                          ) : (
                            <span className="text-slate-400">Chưa cập nhật</span>
                          )}
                        </td>
                        {/* Trạng thái */}
                        <td className="px-4 py-3">
                          <Tag
                            name={row.isAvailable ? 'Đang mở' : 'Đã khóa'}
                            variant={row.isAvailable ? 'default' : 'warning'}
                          />
                        </td>
                        {/* Thao tác */}
                        <td className="sticky right-0 z-10 bg-slate-50 px-4 py-3 shadow-[-2px_0_5px_-2px_rgba(0,0,0,0.06)] group-hover:bg-sky-100/70">
                          <div className="flex items-center gap-1">
                            <TooltipProvider>
                              {/* Xem chi tiết */}
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-1"
                                    onClick={() => navigate(`/lop-khai-giang/${row.id}`)}
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Xem chi tiết</p>
                                </TooltipContent>
                              </Tooltip>
                              {/* Chỉnh sửa */}
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-1"
                                    onClick={() => navigate(`/lop-khai-giang/${row.id}/chinh-sua-lop`)}
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Chỉnh sửa</p>
                                </TooltipContent>
                              </Tooltip>
                              {/* Khóa/Mở lớp */}
                              <Tooltip>
                                <DeleteConfirm
                                  deleteFn={() =>
                                    updateClassStatusFn({
                                      id: row.id,
                                      isAvailable: !row.isAvailable,
                                    })
                                  }
                                  title={row.isAvailable ? 'Khóa lớp' : 'Mở lớp'}
                                  description={
                                    row.isAvailable
                                      ? 'Bạn có chắc chắn muốn khóa lớp này không? Lớp đã khóa học viên sẽ không thể đăng ký lớp này'
                                      : 'Bạn có chắc chắn muốn mở lớp này không? Lớp đã mở học viên sẽ có thể đăng ký lớp này'
                                  }
                                  variant={row.isAvailable ? 'destructive' : 'default'}
                                  confirmText={row.isAvailable ? 'Khóa lớp' : 'Mở lớp'}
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
                                  <p>{row.isAvailable ? 'Khóa lớp' : 'Mở lớp'}</p>
                                </TooltipContent>
                              </Tooltip>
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
