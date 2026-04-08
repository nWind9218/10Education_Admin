import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronLeft } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import { useMutation, useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { cn } from '@/utils'
import DOMPurify from 'dompurify'
import { getExamLocations, getExamSessionById, updateExamSession } from '@/services/exam.service'

import DatePicker from '@/components/Common/DatePicker'
import HowToEmbedMapDialog from './HowToEmbedMapDialog'
import { AxiosError } from 'axios'
import { ExamSchema } from '@/types/schemas'
import { useEffect } from 'react'
import { IExamLocation, IExamPeriod, IExamSession } from '@/types'
import LoadingTable from '@/components/Common/LoadingTable'
import { TimePicker as ReactAccessibleTimePicker } from 'react-accessible-time-picker'

export default function EditExam() {
  const navigate = useNavigate()
  const { id } = useParams()

  const { data: resExamLocations } = useQuery({
    queryKey: ['exam-locations'],
    queryFn: getExamLocations,
    refetchOnWindowFocus: false,
  })

  const examLocations = resExamLocations?.data?.data || []

  const form = useForm<z.infer<typeof ExamSchema>>({
    defaultValues: {
      examDate: '',
      startTime: '',
      endTime: '',
      slot: 0,
      examLocationId: 0,
      period: 'Không xác định',
      capacity: 0,
      fee: 0,
      linkMap: '',
    },
    resolver: zodResolver(ExamSchema),
  })

  // fetch exam detail
  const { data: res, isLoading } = useQuery({
    queryKey: ['exam-detail', id],
    queryFn: () => getExamSessionById(Number(id)),
    enabled: !!id,
    staleTime: 0,
    refetchOnWindowFocus: false,
  })

  // giống ExamDetail
  const examDetail = res?.data?.data

  const isValidGoogleMapLink = (url: string) => {
    return /^https:\/\/www\.google\.com\/maps\/embed/.test(url)
  }

  useEffect(() => {
    if (examDetail) {
      const map =
        examDetail.linkMap && isValidGoogleMapLink(examDetail.linkMap)
          ? `<iframe src="${examDetail.linkMap}" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`
          : ''

      form.reset({
        examDate: examDetail.startTime.split('T')[0],
        startTime: examDetail.startTime.split('T')[1].slice(0, 5),
        endTime: examDetail.endTime.split('T')[1].slice(0, 5),
        slot: examDetail.slot,
        examLocationId: examDetail.examLocationId,
        period:
          examDetail.period === 'Buổi Sáng'
            ? 'Buổi Sáng'
            : examDetail.period === 'Buổi Chiều'
              ? 'Buổi Chiều'
              : examDetail.period === 'Buổi Tối'
                ? 'Buổi Tối'
                : 'Không xác định',
        capacity: examDetail.capacity,
        fee: examDetail.fee,
        linkMap: map,
      })
    }
  }, [examDetail, form])

  const { mutate: editExam, isPending } = useMutation({
    mutationFn: async (data: Partial<IExamSession>) => {
      return updateExamSession(Number(id), data)
    },
    onSuccess: () => {
      navigate('/ca-thi')
      toast.success('Cập nhật ca thi thành công')
    },
    onError: (error: AxiosError<{ message: string }>) => {
      if (error instanceof AxiosError) {
        toast.error('Cập nhật ca thi thất bại', {
          description: error.response?.data?.message || 'Có lỗi xảy ra',
        })
      } else {
        toast.error('Cập nhật ca thi thất bại', {
          description: 'Vui lòng thử lại sau',
        })
      }
    },
  })

  const onSubmit = (data: z.infer<typeof ExamSchema>) => {
    const dataToSubmit = {
      startTime: `${data.examDate}T${data.startTime}:00.000Z`,
      endTime: `${data.examDate}T${data.endTime}:00.000Z`,
      slot: data.slot,
      examLocationId: data.examLocationId,
      period: data.period,
      capacity: data.capacity,
      fee: data.fee,
      linkMap: data.linkMap,
    }
    editExam(dataToSubmit)
  }

  if (isLoading) return <LoadingTable></LoadingTable>

  return (
    <main className="border-gray-2 m-6 flex-1 rounded-lg border bg-white p-6">
      {/* Back button */}
      <div className="mb-6">
        <Button
          onClick={() => navigate('/ca-thi')}
          variant="outline"
          className="mb-4 flex cursor-pointer items-center rounded-xl p-5"
        >
          <ChevronLeft className="rounded-full" />
          Quay lại
        </Button>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {/* Left column */}
        <div className="col-span-2 w-full min-w-0 space-y-6 md:col-span-1">
          <div>
            <label className="mb-2 block text-sm font-medium">Ngày thi</label>
            <DatePicker
              {...form.register('examDate')}
              value={form.watch('examDate')}
              className="w-full"
              onChange={(date) => form.setValue('examDate', date)}
            />
            {form.formState.errors.examDate && (
              <p className="text-sm text-red-500">{form.formState.errors.examDate.message}</p>
            )}
          </div>

          <div className="w-full">
            <label className="mb-2 block text-sm font-medium">Giờ bắt đầu</label>
            <ReactAccessibleTimePicker
              minuteStep={1}
              hourStep={1}
              popoverColumnHourTitle="Giờ"
              popoverColumnMinuteTitle="Phút"
              value={
                form.watch('startTime')
                  ? {
                      hour: form.watch('startTime').split(':')[0],
                      minute: form.watch('startTime').split(':')[1],
                    }
                  : undefined
              }
              onChange={(time) => {
                const hh = time.hour.toString().padStart(2, '0')
                const mm = time.minute.toString().padStart(2, '0')
                form.setValue('startTime', `${hh}:${mm}`)
              }}
            />
            {form.formState.errors.startTime && (
              <p className="text-sm text-red-500">{form.formState.errors.startTime.message}</p>
            )}
          </div>

          {/* Giờ kết thúc */}
          <div className="w-full">
            <label className="mb-2 block text-sm font-medium">Giờ kết thúc</label>
            <ReactAccessibleTimePicker
              minuteStep={1}
              hourStep={1}
              popoverColumnHourTitle="Giờ"
              popoverColumnMinuteTitle="Phút"
              value={
                form.watch('endTime')
                  ? {
                      hour: form.watch('endTime').split(':')[0],
                      minute: form.watch('endTime').split(':')[1],
                    }
                  : undefined
              }
              onChange={(time) => {
                const hh = time.hour.toString().padStart(2, '0')
                const mm = time.minute.toString().padStart(2, '0')
                form.setValue('endTime', `${hh}:${mm}`)
              }}
            />
            {form.formState.errors.endTime && (
              <p className="text-sm text-red-500">{form.formState.errors.endTime.message}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Ca thi</label>
            <Select
              key={form.watch('slot')}
              value={String(form.watch('slot'))}
              onValueChange={(val) => form.setValue('slot', Number(val))}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Chọn ca thi" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Ca 1</SelectItem>
                <SelectItem value="2">Ca 2</SelectItem>
                <SelectItem value="3">Ca 3</SelectItem>
                <SelectItem value="4">Ca 4</SelectItem>
              </SelectContent>
            </Select>
            {form.formState.errors.slot && <p className="text-sm text-red-500">{form.formState.errors.slot.message}</p>}
          </div>
        </div>

        {/* Right column */}
        <div className="col-span-2 w-full min-w-0 space-y-6 md:col-span-1">
          <div>
            <label className="mb-2 block text-sm font-medium">Khu vực thi</label>
            <Select
              key={form.watch('examLocationId')}
              value={String(form.watch('examLocationId'))}
              onValueChange={(val) => form.setValue('examLocationId', Number(val))}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Chọn khu vực" />
              </SelectTrigger>
              <SelectContent>
                {examLocations.map((loc: IExamLocation) => (
                  <SelectItem key={loc.id} value={String(loc.id)}>
                    {loc.city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.examLocationId && (
              <p className="text-sm text-red-500">{form.formState.errors.examLocationId.message}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Buổi thi</label>
            <Select
              key={form.watch('period')}
              onValueChange={(value) => form.setValue('period', value as IExamPeriod)}
              value={form.watch('period')}
              defaultValue={examDetail?.period || 'Buổi Sáng'}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Chọn buổi" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Buổi Sáng">Buổi sáng</SelectItem>
                <SelectItem value="Buổi Chiều">Buổi chiều</SelectItem>
                <SelectItem value="Buổi Tối">Buổi tối</SelectItem>
              </SelectContent>
            </Select>
            {form.formState.errors.period && (
              <p className="text-sm text-red-500">{form.formState.errors.period.message}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Số lượng thí sinh</label>
            <Input
              {...form.register('capacity', {
                validate: (val) => !isNaN(Number(val)) || 'Phải nhập số hợp lệ',
              })}
              type="text"
              placeholder="Số lượng thí sinh"
            />
            {form.formState.errors.capacity && (
              <p className="text-sm text-red-500">{form.formState.errors.capacity.message}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Chi phí thi</label>
            <Input
              {...form.register('fee', {
                validate: (val) => !isNaN(Number(val)) || 'Phải nhập số hợp lệ',
              })}
              type="text"
              placeholder="Nhập chi phí thi"
            />
            {form.formState.errors.fee && <p className="text-sm text-red-500">{form.formState.errors.fee.message}</p>}
          </div>
        </div>

        {/* Google Map */}
        <div className="col-span-2 space-y-4">
          <div>
            <div className="flex justify-between">
              <label className="mb-2 block text-sm font-medium">Link Google map</label>
              <HowToEmbedMapDialog />
            </div>
            <Input {...form.register('linkMap')} type="search" placeholder="Gắn link Google map" />
            {form.formState.errors.linkMap && (
              <p className="text-sm text-red-500">{form.formState.errors.linkMap.message}</p>
            )}
          </div>

          <div
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(form.watch('linkMap') || '', {
                ALLOWED_TAGS: ['iframe'],
                ALLOWED_ATTR: [
                  'src',
                  'width',
                  'height',
                  'style',
                  'frameborder',
                  'allow',
                  'allowfullscreen',
                  'loading',
                  'referrerpolicy',
                ],
              }),
            }}
            className={cn('w-full [&>iframe]:h-full [&>iframe]:w-full', form.watch('linkMap') && 'h-[450px]')}
          />
        </div>

        {/* Footer */}
        <div className="col-span-1 flex justify-center md:col-span-2">
          <Button type="submit" className="px-10" disabled={isPending}>
            Cập nhật ca thi
          </Button>
        </div>
      </form>
    </main>
  )
}
