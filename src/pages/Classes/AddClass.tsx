import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useMutation, useQuery } from '@tanstack/react-query'
import { getCertificates } from '@/services/certificate.service'
import { getSubjects } from '@/services/subject.service'
import { createClass } from '@/services/class.service'
import { toast } from 'sonner'
import { ISubject } from '@/types'
import { ICertificate } from '@/types'
import { AxiosError } from 'axios'
import { classSchema } from '@/types/schemas'

export default function AddClass() {
  const navigate = useNavigate()
  const form = useForm({
    defaultValues: {
      className: '',
      fee: 0,
      subjectId: 0,
      certificateId: 0,
      linkGroup: '',
      linkMeeting: '',
    },
    resolver: zodResolver(classSchema),
  })

  const { data: subjects } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => getSubjects(),
    refetchOnWindowFocus: false,
  })
  const { data: certificates } = useQuery({
    queryKey: ['certificates'],
    queryFn: () => getCertificates(),
    refetchOnWindowFocus: false,
  })

  const { mutate: addClass } = useMutation({
    mutationFn: (data: any) => createClass(data),
    onSuccess: () => {
      navigate('/lop-khai-giang')
      toast.success('Thêm lớp học thành công')
    },
    onError: (error: AxiosError<{ message: string }>) => {
      if (error instanceof AxiosError) {
        toast.error('Thêm lớp học thất bại', {
          description: error.response?.data?.message || 'Có lỗi xảy ra',
        })
      } else {
        toast.error('Thêm lớp học thất bại', {
          description: 'Vui lòng thử lại sau',
        })
      }
    },
  })

  const onSubmit = async (data: any) => {
    const submitData = {
      subjectId: data.subjectId,
      certificateId: data.certificateId,
      className: data.className.trim(),
      fee: Number(data.fee),
      linkGroup: data.linkGroup,
      linkMeeting: data.linkMeeting,
    }
    addClass(submitData)
  }

  // fetch class detail

  return (
    <main className="border-gray-2 m-6 flex-1 rounded-lg border bg-white p-6">
      {/* Nút back */}
      <div className="mb-6">
        <Button variant="outline" className="h-10 w-10 rounded-full" onClick={() => navigate(-1)}>
          <ChevronLeft strokeWidth={3} className="size-5" />
        </Button>
      </div>
      {/* Form */}
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {/* Left column */}
        <div className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium">Tên lớp</label>
            <Input {...form.register('className')} placeholder="Nhập tên lớp" />
            {form.formState.errors.className && (
              <p className="text-sm text-red-500">{form.formState.errors.className.message as string}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Môn học</label>
            <Select onValueChange={(val) => form.setValue('subjectId', Number(val))}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Chọn môn học" />
              </SelectTrigger>
              <SelectContent>
                {subjects?.data?.data.map((subject: ISubject) => (
                  <SelectItem key={subject.id} value={'' + subject.id}>
                    {subject.subjectName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.subjectId && (
              <p className="text-sm text-red-500">{form.formState.errors.subjectId.message as string}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Chứng chỉ</label>
            <Select onValueChange={(val) => form.setValue('certificateId', Number(val))}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Chọn chứng chỉ" />
              </SelectTrigger>
              <SelectContent>
                {certificates?.data?.data.map((certificate: ICertificate) => (
                  <SelectItem key={certificate.id} value={'' + certificate.id}>
                    {certificate.certificateName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.certificateId && (
              <p className="text-sm text-red-500">{form.formState.errors.certificateId.message as string}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Học phí</label>
            <Input
              {...form.register('fee', {
                validate: (val) => !isNaN(Number(val)) || 'Phải nhập số hợp lệ',
              })}
              type="text"
              placeholder="Nhập học phí"
            />
            {form.formState.errors.fee && (
              <p className="text-sm text-red-500">{form.formState.errors.fee.message as string}</p>
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium">Link group lớp</label>
            <Input {...form.register('linkGroup')} placeholder="Gắn link" />
            {form.formState.errors.linkGroup && (
              <p className="text-sm text-red-500">{form.formState.errors.linkGroup.message as string}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Link zoom</label>
            <Input {...form.register('linkMeeting')} placeholder="Gắn link" />
            {form.formState.errors.linkMeeting && (
              <p className="text-sm text-red-500">{form.formState.errors.linkMeeting.message as string}</p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="col-span-1 md:col-span-2 flex justify-center">
          <Button type="submit" className="px-10">
            Thêm lớp học
          </Button>
        </div>
      </form>
    </main>
  )
}
