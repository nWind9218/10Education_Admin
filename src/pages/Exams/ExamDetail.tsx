import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Users } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { cn } from '@/utils'
import DOMPurify from 'dompurify'
import { getExamLocations, getExamSessionById } from '@/services/exam.service'
import DatePicker from '@/components/Common/DatePicker'
import HowToEmbedMapDialog from './HowToEmbedMapDialog'
import { ExamSchema } from '@/types/schemas'
import { useEffect } from 'react'
import { IExamLocation } from '@/types'
import GoBackButton from '@/components/Common/GoBackButton'
import LoadingTable from '@/components/Common/LoadingTable'

export default function ExamDetail() {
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

  const { data: res, isLoading } = useQuery({
    queryKey: ['exam-detail', id],
    queryFn: () => getExamSessionById(Number(id)),
    enabled: !!id,
    refetchOnWindowFocus: false,
  })

  const examDetail = res?.data?.data

  useEffect(() => {
    if (examDetail) {
      const map = examDetail.linkMap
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

  if (isLoading) return <LoadingTable></LoadingTable>

  return (
    <div className="space-y-6 p-6">
      {/* Form Section */}
      <div className="flex justify-between">
        <GoBackButton />
        <Button onClick={() => navigate(`/ca-thi/${id}/thi-sinh`)}>
          <Users className="rounded-full" />
          Xem danh sách thí sinh
        </Button>
      </div>

      <h2 className="mb-6 text-center text-3xl font-medium">{isLoading ? 'Đang tải...' : 'Chi tiết ca thi'}</h2>

      <div className="grid grid-cols-1 gap-8 rounded-lg bg-white p-6 shadow-md md:grid-cols-2">
        {/* Left column */}
        <div className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium">Ngày thi</label>
            <DatePicker disabled value={form.watch('examDate')} className="w-full" onChange={() => {}} />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Giờ bắt đầu</label>
            <Input disabled value={form.watch('startTime')} />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Giờ kết thúc</label>
            <Input disabled value={form.watch('endTime')} />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Ca thi</label>
            <Select disabled value={String(form.watch('slot'))} onValueChange={() => {}}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Ca 1</SelectItem>
                <SelectItem value="2">Ca 2</SelectItem>
                <SelectItem value="3">Ca 3</SelectItem>
                <SelectItem value="4">Ca 4</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium">Khu vực thi</label>
            <Select disabled value={String(form.watch('examLocationId'))} onValueChange={() => {}}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {examLocations.map((loc: IExamLocation) => (
                  <SelectItem key={loc.id} value={String(loc.id)}>
                    {loc.city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Buổi thi</label>
            <Input disabled value={form.watch('period')} />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Số lượng thí sinh</label>
            <Input disabled type="number" value={form.watch('capacity')} />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Chi phí thi</label>
            <Input disabled type="number" value={form.watch('fee')} />
          </div>
        </div>

        {/* Google Map */}
        <div className="col-span-2 space-y-4">
          <div>
            <div className="flex justify-between">
              <label className="mb-2 block text-sm font-medium">Link Google map</label>
              <HowToEmbedMapDialog />
            </div>
            <Input disabled type="search" value={form.watch('linkMap')} />
          </div>

          <div
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(form.watch('linkMap') || '', {
                ALLOWED_TAGS: ['iframe'],
                ALLOWED_ATTR: ['src', 'width', 'height', 'frameborder', 'allow', 'allowfullscreen'],
              }),
            }}
            className={cn('w-full [&>iframe]:h-full [&>iframe]:w-full', form.watch('linkMap') && 'h-[450px]')}
          />
        </div>
      </div>
    </div>
  )
}
