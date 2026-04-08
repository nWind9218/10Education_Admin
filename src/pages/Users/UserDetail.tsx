import { Input } from '@/components/ui/input'
import { useForm } from 'react-hook-form'
import { useParams } from 'react-router'
import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getUserById, IUser } from '@/services/user.service'
import GoBackButton from '@/components/Common/GoBackButton'

const UserDetail = () => {
  const { id } = useParams() // lấy id từ URL
  const form = useForm<IUser>()

  const { data: resUser } = useQuery({
    queryKey: ['user', id],
    queryFn: () => getUserById(Number(id)),
    enabled: !!id,
  })

  useEffect(() => {
    const user = resUser?.data
    if (user) {
      form.reset({
        id: user.id,
        fullName: user.fullName || 'Không xác định',
        email: user.email,
        gender: user.gender === 'MALE' ? 'Nam' : user.gender === 'FEMALE' ? 'Nữ' : 'Không xác định',
        dateOfBirth: user.dateOfBirth?.toString().split('T')[0] || 'Không xác định',
        phone: user.phone || 'Không xác định',
        identityNumber: user.identityNumber || 'Không xác định',
        organization: user.organization || 'Không xác định',
        address: user.address || 'Không xác định',
      })
    }
  }, [resUser])

  return (
    <main className="flex-1 rounded-lg border border-[#eaeaea] bg-white p-6 m-6 shadow-lg">
      {/* Back */}
      <div className="mb-6">
        <GoBackButton />
      </div>

      {/* Form readonly */}
      <p className="mb-8 text-center text-2xl font-semibold">Chi tiết tài khoản</p>
      <form className="grid grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium">Họ và tên</label>
            <Input {...form.register('fullName')} disabled />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">Email</label>
            <Input {...form.register('email')} disabled />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">Giới tính</label>
            <Input {...form.register('gender')} disabled />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">Ngày sinh</label>
            <Input {...form.register('dateOfBirth')} disabled />
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium">Số điện thoại</label>
            <Input {...form.register('phone')} disabled />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">CMND/CCCD</label>
            <Input {...form.register('identityNumber')} disabled />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">Tên trường/đơn vị công tác</label>
            <Input {...form.register('organization')} disabled />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">Địa chỉ nhà ở</label>
            <Input {...form.register('address')} disabled />
          </div>
        </div>
      </form>
    </main>
  )
}

export default UserDetail
