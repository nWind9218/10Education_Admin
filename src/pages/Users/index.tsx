import { Button } from '@/components/ui/button'
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'
import { Briefcase, ChevronDown, Eye, Mail, Pencil, Search, ShieldCheck, User } from 'lucide-react'
import { useState, useRef } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import instance from '@/api/instance'
import { Input } from '@/components/ui/input'
import { getUsers, IUser } from '@/services/user.service'
import { AxiosError } from 'axios'
import { PaginationWithLinks } from '@/components/ui/pagination-with-links'
import { useQuery, useQueryClient } from '@tanstack/react-query'

const Users = () => {
  const navigate = useNavigate()

  // State users
  const [loadingSubmit, setLoadingSubmit] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    id: '',
    email: '',
    fullName: '',
    password: '',
    role: '',
  })

  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const [isEditing, setIsEditing] = useState(false)
  const formRef = useRef<HTMLDivElement>(null)
  // Fetch user từ BE khi load trang
  const { data: res, isLoading } = useQuery({
    queryKey: ['users', page, search],
    queryFn: () => getUsers({ page, keyword: search }),
    refetchOnWindowFocus: false,
  })

  const usersData = res?.data?.data || []
  const totalPage = res?.data?.totalPages || 1

  const queryClient = useQueryClient()

  // Xử lý input
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  // Submit form (tạo hoặc lưu chỉnh sửa)
  const handleSubmit = async () => {
    setLoadingSubmit(true)
    try {
      if (isEditing) {
        // Update user (PATCH /users/:id)
        await instance.patch(`/users/update-role`, {
          userId: formData.id,
          newRole: formData.role.toUpperCase(),
        })
        toast.success('Cập nhật tài khoản thành công')
        queryClient.invalidateQueries({ queryKey: ['users'] })
        setIsEditing(false)
      } else {
        // Tạo user mới
        if (!formData.email || !formData.fullName || !formData.role) {
          toast.error('Vui lòng nhập đầy đủ thông tin')
          return
        }

        await instance.post(`/users/google-sso`, {
          email: formData.email,
          fullName: formData.fullName,
          role: formData.role.toUpperCase(),
        })
        toast.success('Tạo tài khoản thành công')
        queryClient.invalidateQueries({ queryKey: ['users'] })
      }

      setFormData({ id: '', email: '', fullName: '', password: '', role: '' })
    } catch (err) {
      if (err instanceof AxiosError) {
        toast.error(`Lỗi khi ${isEditing ? 'cập nhật' : 'tạo'} tài khoản:`, {
          description: err.response?.data.message || err.message,
        })
      } else {
        toast.error(`Lỗi khi ${isEditing ? 'cập nhật' : 'tạo'} tài khoản:`)
      }
    } finally {
      setLoadingSubmit(false)
    }
  }

  // Edit user
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleEdit = (user: any) => {
    formRef.current?.scrollIntoView({ behavior: 'smooth' })
    setFormData(user)
    setIsEditing(true)
  }

  // Back về form tạo user
  const handleBack = () => {
    setFormData({ id: '', email: '', fullName: '', password: '', role: '' })
    setIsEditing(false)
  }

  const handleChangePage = (page: number) => {
    setPage(page)
  }

  return (
    <div className="min-h-screen flex-1 bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="relative m-10 mb-20">
        {/* User Form */}
        <div className="mb-8 rounded-xl border border-gray-100 bg-white p-6 shadow-lg backdrop-blur-sm lg:p-8 lg:pb-12">
          <div className="mb-8 text-center">
            <h2 className="mb-2 text-3xl font-semibold text-gray-900">
              {isEditing ? 'Sửa thông tin tài khoản' : 'Tạo tài khoản người dùng'}
            </h2>
          </div>

          <div className="flex flex-col gap-6" ref={formRef}>
            {/* Email */}
            {!isEditing && (
              <div className="group">
                <label className="group-focus-within:text-primary mb-2 block text-sm font-semibold text-gray-700 transition-colors">
                  Email <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Nhập địa chỉ email"
                    className="p-3 pl-10"
                    readOnly={isEditing}
                    disabled={isEditing}
                  />
                  <Mail className="group-focus-within:text-primary absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400 transition-colors" />
                </div>
              </div>
            )}

            {/* FullName */}
            {!isEditing && (
              <div className="group">
                <label className="group-focus-within:text-primary mb-2 block text-sm font-semibold text-gray-700 transition-colors">
                  Họ và tên <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Nhập họ và tên đầy đủ"
                    className="p-3 pl-10"
                    readOnly={isEditing}
                    disabled={isEditing}
                  />
                  <User className="group-focus-within:text-primary absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400 transition-colors" />
                </div>
              </div>
            )}

            {/* Role */}
            <div className="group">
              <label className="group-focus-within:text-primary mb-2 block text-sm font-semibold text-gray-700 transition-colors">
                Vai trò <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full appearance-none rounded-lg border border-gray-400 bg-white p-2 pr-10 pl-10 text-gray-900 transition-all duration-200 hover:border-gray-400 focus:ring-2 focus:ring-blue-200 focus:outline-none"
                >
                  <option value="" disabled className="text-gray-500">
                    Chọn vai trò phù hợp
                  </option>
                  <option value="MODERATOR" className="text-gray-900">
                    <ShieldCheck className="h-4 w-4" /> Moderator
                  </option>
                  <option value="SALE" className="text-gray-900">
                    <Briefcase className="h-4 w-4" /> Sale
                  </option>
                  <option value="USER" className="text-gray-900">
                    <User className="h-4 w-4" /> User
                  </option>
                  <option value="ACCOUNTANT" className="text-gray-900">
                    <User className="h-4 w-4" /> Accountant
                  </option>
                </select>
                <Briefcase className="group-focus-within:text-primary absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400 transition-colors" />
                <ChevronDown className="group-focus-within:text-primary pointer-events-none absolute top-1/2 right-3 h-5 w-5 -translate-y-1/2 transform text-gray-400 transition-colors" />
              </div>
            </div>
          </div>

          <div className="mt-8 flex justify-center gap-4">
            <Button
              onClick={handleSubmit}
              disabled={loadingSubmit}
              className="bg-btn hover:bg-btn-hover transform rounded-lg px-8 py-3 font-semibold text-white shadow-lg transition-all duration-200"
            >
              {isEditing ? 'Lưu thông tin' : 'Tạo tài khoản'}
            </Button>
            {isEditing && (
              <Button
                variant="outline"
                onClick={handleBack}
                className="rounded-lg border-2 border-gray-300 px-8 py-3 font-semibold text-gray-700 transition-all duration-200 hover:border-gray-400 hover:bg-gray-50"
              >
                ← Quay lại
              </Button>
            )}
          </div>
        </div>
        {/*  */}
        <div className="mb-8 flex items-center gap-2">
          <div className="relative">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
            <Input
              placeholder="Tìm người dùng theo email"
              className="w-64 border-[#c8c8c8] bg-white pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button onClick={() => setPage(1)}>Tìm kiếm</Button>
        </div>

        {/* User List */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
          <div className="border-b border-gray-200 px-6 py-4 text-center">
            <h3 className="text-xl font-semibold text-gray-900"> Danh sách người dùng</h3>
            <p className="mt-1 text-sm text-gray-600">Quản lý và theo dõi tất cả tài khoản người dùng</p>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center p-12">
              <div className="flex items-center space-x-3">
                <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <span className="font-medium text-gray-600">Đang tải dữ liệu...</span>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold tracking-wider text-gray-700 uppercase">
                      Email
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold tracking-wider text-gray-700 uppercase">
                      Họ và tên
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold tracking-wider text-gray-700 uppercase">
                      Vai trò
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold tracking-wider text-gray-700 uppercase">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {usersData.map((user: IUser, index: number) => (
                    <tr key={index} className="transition-colors duration-150 hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="text-sm font-medium text-gray-900">{user.email}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium whitespace-nowrap text-gray-900">{user.fullName}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-medium ${
                            user.role === 'ADMIN'
                              ? 'bg-red-100 text-red-800'
                              : user.role === 'MODERATOR'
                                ? 'bg-purple-100 text-purple-800'
                                : user.role === 'SALE'
                                  ? 'bg-green-100 text-green-800'
                                  : user.role === 'ACCOUNTANT'
                                    ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {user.role === 'ADMIN' ? (
                            <ShieldCheck className="h-5 w-5 pr-1" /> // có thể đổi icon khác, ví dụ Crown
                          ) : user.role === 'MODERATOR' ? (
                            <ShieldCheck className="h-5 w-5 pr-1" />
                          ) : user.role === 'SALE' ? (
                            <Briefcase className="h-5 w-5 pr-1" />
                          ) : user.role === 'ACCOUNTANT' ? (
                            <Briefcase className="h-5 w-5 pr-1" />
                          ) : (
                            <User className="h-5 w-5 pr-1" />
                          )}

                          {user.role === 'ADMIN'
                            ? 'Admin'
                            : user.role === 'MODERATOR'
                              ? 'Moderator'
                              : user.role === 'SALE'
                                ? 'Sale'
                                : user.role === 'ACCOUNTANT'
                                  ? 'Accountant'
                                : 'User'}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-sm font-medium whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <TooltipProvider>
                            {/* Xem chi tiết */}
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-9 w-9 p-0 transition-colors duration-150 hover:bg-blue-50 hover:text-blue-600"
                                  onClick={() => navigate(`/quan-ly-tai-khoan/${user.id}`)}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent className="">
                                <p>Xem chi tiết</p>
                              </TooltipContent>
                            </Tooltip>

                            {/* Chỉnh sửa */}
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-9 w-9 p-0 transition-colors duration-150 hover:bg-green-50 hover:text-green-600"
                                  onClick={() => handleEdit(user)}
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent className="">
                                <p>Chỉnh sửa</p>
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
          )}
        </div>
        <PaginationWithLinks
          className="absolute -bottom-12 mt-4"
          page={page}
          handleChangePage={handleChangePage}
          pageSize={10}
          totalCount={totalPage * 10}
        />
      </div>
    </div>
  )
}

export default Users
