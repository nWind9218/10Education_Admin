/* eslint-disable complexity */
'use client'

import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

import BirthdatePicker from '@/components/Common/BirthdatePicker'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { cn } from '@/utils/cn'
import { useQueryClient } from '@tanstack/react-query'
import instance from '@/api/instance'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import { AxiosError } from 'axios'
import { IUser } from '@/services/user.service'
dayjs.extend(utc)

// Schema validate
const ProfileSchema = z.object({
  fullName: z.string().trim().min(1, { message: 'Họ và tên không được để trống.' }),
  email: z.string().trim().min(1, { message: 'Hãy nhập email hợp lệ.' }),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9]{9,11}$/, { message: 'Số điện thoại không hợp lệ.' }),
  gender: z.string().trim().optional(),
  identityNumber: z
    .string()
    .trim()
    .regex(/^\d{12}$/, { message: 'Số CMND/CCCD không hợp lệ.' })
    .or(z.literal(''))
    .nullable(),
  dateOfBirth: z.string().trim().nullable().optional(),
  address: z.string().trim().nullable().optional(),
  organization: z.string().trim().nullable().optional(),
})

export default function ProfileForm({ user }: { user: IUser | null }) {
  const [saving, setSaving] = useState(false)
  const queryClient = useQueryClient()

  const form = useForm<z.infer<typeof ProfileSchema>>({
    resolver: zodResolver(ProfileSchema),
    defaultValues: {
      fullName: user?.fullName ?? '',
      email: user?.email ?? '',
      gender: user?.gender ?? '',
      identityNumber: user?.identityNumber ?? '',
      phone: user?.phone ?? '',
      dateOfBirth: user?.dateOfBirth ?? null,
      address: user?.address ?? '',
      organization: user?.organization ?? '',
    },
  })

  // Gọi API update BE khi submit
  const onSubmit = async (values: z.infer<typeof ProfileSchema>) => {
    if (!form.formState.isDirty) {
      toast.info('Không có thay đổi nào')
      return
    }

    const newData = {
      fullName: values.fullName,
      gender: values.gender,
      identityNumber: values.identityNumber || undefined,
      phone: values.phone,
      dateOfBirth: values.dateOfBirth ? values.dateOfBirth : null,
      address: values.address || undefined,
      organization: values.organization || undefined,
    }

    try {
      setSaving(true)
      const res = await instance.put('/users/me', newData, {
        withCredentials: true,
      })

      toast.success(res.data?.message || 'Cập nhật thông tin thành công')
      // Fetch lại user mới
      const refreshed = await instance.get('/users/information', { withCredentials: true })
      queryClient.invalidateQueries({ queryKey: ['profile'] })
      form.reset({
        fullName: refreshed.data?.user.fullName,
        email: refreshed.data?.user.email,
        gender: refreshed.data?.user.gender,
        dateOfBirth: refreshed.data?.user.dateOfBirth,
        address: refreshed.data?.user.address,
        organization: refreshed.data?.user.organization,
        identityNumber: refreshed.data?.user.identityNumber,
        phone: refreshed.data?.user.phone,
      })
    } catch (error) {
      if (error instanceof AxiosError) {
        toast.error(error.response?.data?.message || 'Cập nhật thông tin thất bại')
      } else {
        toast.error('Cập nhật thông tin thất bại')
      }
    } finally {
      setSaving(false)
    }
  }

  const fieldClass = 'space-y-2 mb-4'

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid w-full gap-6 lg:flex-1">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Left column */}
          <div className="flex flex-col">
            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem className={fieldClass}>
                  <FormLabel>
                    Họ và tên <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Nhập họ và tên của bạn" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className={fieldClass}>
                  <FormLabel>
                    Email <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input type="email" readOnly placeholder="Nhập email của bạn" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="gender"
              render={({ field }) => (
                <FormItem className={cn(fieldClass, 'h-[66px]')}>
                  <FormLabel> Giới tính </FormLabel>
                  <FormControl>
                    <RadioGroup value={field.value} onValueChange={field.onChange} className="s flex items-center">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem id="gt-nam" value="MALE" />
                        <Label htmlFor="gt-nam" className="text-[#0b0b0b]">
                          Nam
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem id="gt-nu" value="FEMALE" />
                        <Label htmlFor="gt-nu" className="text-[#0b0b0b]">
                          Nữ
                        </Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="identityNumber"
              render={({ field }) => (
                <FormItem className={fieldClass}>
                  <FormLabel>Số CMND/CCCD</FormLabel>
                  <FormControl>
                    <Input placeholder="Nhập số giấy tờ tùy thân" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Right column */}
          <div className="flex flex-col">
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem className={fieldClass}>
                  <FormLabel>
                    Số điện thoại <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input type="tel" placeholder="Nhập số điện thoại" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="dateOfBirth"
              render={({ field }) => (
                <FormItem className={fieldClass}>
                  <FormLabel>Ngày sinh</FormLabel>
                  <BirthdatePicker
                    className="w-full"
                    value={field.value ? dayjs.utc(field.value).toDate() : undefined}
                    onChange={(date) => {
                      if (!date) {
                        field.onChange('')
                        return
                      }
                      // Ép chọn ngày -> lấy đúng YYYY-MM-DD, sau đó set về 00:00 UTC
                      const isoUtc = dayjs(date).format('YYYY-MM-DD') + 'T00:00:00.000Z'
                      field.onChange(isoUtc)
                    }}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem className={fieldClass}>
                  <FormLabel>Địa chỉ</FormLabel>
                  <FormControl>
                    <Input placeholder="Nhập theo địa giới hành chính mới" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="organization"
              render={({ field }) => (
                <FormItem className={fieldClass}>
                  <FormLabel>Tên trường/Đơn vị công tác</FormLabel>
                  <FormControl>
                    <Input placeholder="Nhập tên trường học/đơn vị công tác của bạn" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <div
          className={cn(
            'flex transform items-center justify-center gap-2 transition-all duration-300 ease-in-out',
            !form.formState.isDirty ? 'pointer-events-none scale-95 opacity-0' : 'scale-100 opacity-100',
          )}
        >
          <Button type="submit" disabled={saving} className={cn('', saving && 'opacity-75')}>
            {saving ? 'Đang lưu...' : 'Lưu thông tin'}
          </Button>
        </div>
      </form>
    </Form>
  )
}
