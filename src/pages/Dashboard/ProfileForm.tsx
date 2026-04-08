import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/utils/cn'
import { useState } from 'react'

export default function ProfileForm() {
  const [saving, setSaving] = useState(false)

  function onSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setTimeout(() => setSaving(false), 1200)
  }

  const fieldClass = 'space-y-2'

  return (
    <form onSubmit={onSave} className="grid w-full gap-6 lg:flex-1">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Left column */}
        <div className="grid gap-6">
          <div className={fieldClass}>
            <Label className="text-[#4f4f4f]">Họ và tên:</Label>
            <Input
              placeholder="Nhập họ và tên của bạn"
              className="h-11 rounded-xl border-[#d9d9d9] placeholder:text-[#a8a8a8]"
            />
          </div>

          <div className={fieldClass}>
            <Label className="text-[#4f4f4f]">Email:</Label>
            <Input
              type="email"
              placeholder="Nhập email của bạn"
              className="h-11 rounded-xl border-[#d9d9d9] placeholder:text-[#a8a8a8]"
            />
          </div>

          <div className={fieldClass}>
            <Label className="text-[#4f4f4f]">Giới tính:</Label>
            <Input placeholder="Nam/Nữ/Khác" className="h-11 rounded-xl border-[#d9d9d9] placeholder:text-[#a8a8a8]" />
          </div>

          <div className={fieldClass}>
            <Label className="text-[#4f4f4f]">Số CMND/CCCD</Label>
            <Input
              placeholder="Nhập số giấy tờ tùy thân"
              className="h-11 rounded-xl border-[#d9d9d9] placeholder:text-[#a8a8a8]"
            />
          </div>
        </div>

        {/* Right column */}
        <div className="grid gap-6">
          <div className={fieldClass}>
            <Label className="text-[#4f4f4f]">Số điện thoại</Label>
            <Input
              type="tel"
              placeholder="Nhập số điện thoại"
              className="h-11 rounded-xl border-[#d9d9d9] placeholder:text-[#a8a8a8]"
            />
          </div>

          <div className={fieldClass}>
            <Label className="text-[#4f4f4f]">Ngày sinh:</Label>
            <Input placeholder="dd/mm/yyyy" className="h-11 rounded-xl border-[#d9d9d9] placeholder:text-[#a8a8a8]" />
          </div>

          <div className={fieldClass}>
            <Label className="text-[#4f4f4f]">Địa chỉ:</Label>
            <Input
              placeholder="Theo địa giới hành chính mới"
              className="h-11 rounded-xl border-[#d9d9d9] placeholder:text-[#a8a8a8]"
            />
          </div>

          <div className={fieldClass}>
            <Label className="text-[#4f4f4f]">Tên trường/ Đơn vị công tác</Label>
            <Input
              placeholder="Nhập tên trường học/ đơn vị công tác bạn"
              className="h-11 rounded-xl border-[#d9d9d9] placeholder:text-[#a8a8a8]"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={saving}
          className={cn('h-12 rounded-2xl bg-[#a8a8a8] px-6 text-white hover:bg-[#959595]', saving && 'opacity-75')}
        >
          {saving ? 'Đang lưu...' : 'Lưu thông tin'}
        </Button>
      </div>
    </form>
  )
}
