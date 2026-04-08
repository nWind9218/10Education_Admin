import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { AxiosError } from 'axios'
import { getClassById, updateClass } from '@/services/class.service'
import { getSubjects } from '@/services/subject.service'
import { getCertificates } from '@/services/certificate.service'
import { ISubject, ICertificate } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ChevronLeft, Loader2 } from 'lucide-react'
import { classSchema } from '@/types/schemas'
import { useEffect } from 'react'

export default function EditClass() {
  const navigate = useNavigate()
  const { id } = useParams()
  const queryClient = useQueryClient()

  const { data: subjects } = useQuery({
    queryKey: ['subjects'],
    queryFn: getSubjects,
    refetchOnWindowFocus: false,
  })
  const { data: certificates } = useQuery({
    queryKey: ['certificates'],
    queryFn: getCertificates,
    refetchOnWindowFocus: false,
  })

  const form = useForm({
    resolver: zodResolver(classSchema),
    defaultValues: {
      className: '',
      fee: 0,
      subjectId: 0,
      certificateId: 0,
      linkGroup: '',
      linkMeeting: '',
    },
  })

  const { data: res, isLoading } = useQuery({
    queryKey: ['class-detail', id],
    queryFn: () => getClassById(Number(id)),
    staleTime: 0,
    refetchOnWindowFocus: false,
  })

  useEffect(() => {
    if (res?.data) {
      const detail = res.data.data
      form.reset({
        className: detail.className.trim() || '',
        fee: detail.fee || '',
        subjectId: detail.subject?.id || 0,
        certificateId: detail.certification?.id || 0,
        linkGroup: detail.linkGroup || '',
        linkMeeting: detail.linkMeeting || '',
      })
    }
  }, [res, form])

  const { mutate: editClass, isPending } = useMutation({
    mutationFn: (data: any) => updateClass(Number(id), data),
    onSuccess: () => {
      toast.success('Cập nhật lớp học thành công')
      queryClient.invalidateQueries({ queryKey: ['class-detail', id] })
      navigate('/lop-khai-giang')
    },
    onError: (error: AxiosError<{ message: string }>) => {
      if (error instanceof AxiosError) {
        toast.error('Cập nhật lớp học thất bại', {
          description: error.response?.data?.message || 'Có lỗi xảy ra',
        })
      } else {
        toast.error('Cập nhật lớp học thất bại', { description: 'Vui lòng thử lại sau' })
      }
    },
  })

  const onSubmit = (data: any) => {
    editClass(data)
  }

  if (isLoading)
    return (
      <div className="rounded-lg bg-white p-6 shadow-md">
        <div className="flex items-center justify-center">
          <Loader2 className="h-4 w-4 animate-spin" />
        </div>
      </div>
    )

  return (
    <main className="border-gray-2 m-6 flex-1 rounded-lg border bg-white p-6">
      {/* Nút back */}
      <div className="mb-6">
        <Button variant="outline" className="h-10 w-10 rounded-full" onClick={() => navigate('/ca-thi')}>
          <ChevronLeft strokeWidth={3} className="size-5" />
        </Button>
      </div>

      <h2 className="mb-6 text-center text-3xl font-medium">Chỉnh sửa lớp học</h2>

      <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {/* Left column */}
        <div className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium">Tên lớp</label>
            <Input {...form.register('className')} />
            {form.formState.errors.className && (
              <p className="text-sm text-red-500">{form.formState.errors.className.message as string}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Môn học</label>
            <Select
              key={form.watch('subjectId')} // ép re-render khi reset thay đổi
              value={form.watch('subjectId')?.toString()}
              onValueChange={(val) => form.setValue('subjectId', Number(val))}
            >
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
            <Select
              key={form.watch('certificateId')}
              value={form.watch('certificateId')?.toString()}
              onValueChange={(val) => form.setValue('certificateId', Number(val))}
            >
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
            <Input {...form.register('linkGroup')} />
            {form.formState.errors.linkGroup && (
              <p className="text-sm text-red-500">{form.formState.errors.linkGroup.message as string}</p>
            )}
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">Link zoom</label>
            <Input {...form.register('linkMeeting')} />
            {form.formState.errors.linkMeeting && (
              <p className="text-sm text-red-500">{form.formState.errors.linkMeeting.message as string}</p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="col-span-1 md:col-span-2 flex justify-center">
          <Button type="submit" disabled={isPending} className="px-10">
            Cập nhật lớp học
          </Button>
        </div>
      </form>
    </main>
  )
}
