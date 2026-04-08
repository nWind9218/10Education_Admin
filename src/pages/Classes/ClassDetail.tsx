import { Pencil, Trash2, ChevronLeft, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useNavigate, useParams } from 'react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getClassById } from '@/services/class.service'
import { createClassSchedule, deleteClassSchedule, updateClassSchedule } from '@/services/classSchedules.service'
import { useState } from 'react'
import { TooltipContent, Tooltip, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'
import { ISchedule } from '@/types/index'
import { toast } from 'sonner'
import { SLOT_INDEX_ARRAY } from '@/constants'
import DeleteConfirm from '@/components/Common/DeleteConfirm'
import { AxiosError } from 'axios'
import DatePicker from '@/components/Common/DatePicker'
import { Input } from '@/components/ui/input'
import { TimePicker as ReactAccessibleTimePicker } from 'react-accessible-time-picker'
import StudentTable from './ClassRegistrations'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
dayjs.extend(utc)

export default function ClassDetail() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [slotIndex, setSlotIndex] = useState(0)
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [editMode, setEditMode] = useState(false)
  const [editingSchedule, setEditingSchedule] = useState<ISchedule | null>(null)
  const [showInputs, setShowInputs] = useState(false)
  const [loading, setLoading] = useState(false) // <-- thêm state

  const queryClient = useQueryClient()

  const { data: res } = useQuery({
    queryKey: ['class-detail', id],
    queryFn: () => getClassById(Number(id)),
    enabled: !!id,
  })

  const classDetail = res?.data?.data

  function getHourMinute(iso: string) {
    return iso.split('T')[1].substring(0, 5)
  }

  const handleEditSchedule = (slotIndex: number, schedule: ISchedule | undefined) => {
    setSlotIndex(slotIndex)
    setShowInputs(true)

    if (schedule) {
      // Edit existing schedule
      setEditMode(true)
      setEditingSchedule(schedule)
      setDate(schedule.startTime.split('T')[0])
      setStartTime(getHourMinute(schedule.startTime))
      setEndTime(getHourMinute(schedule.endTime))
    } else {
      // Create new schedule
      setEditMode(false)
      setEditingSchedule(null)
      setDate('')
      setStartTime('')
      setEndTime('')
    }
  }

  const handleSubmitSchedule = async () => {
    if (!date || !startTime || !endTime || !SLOT_INDEX_ARRAY.includes(slotIndex.toString())) {
      toast.error('Vui lòng nhập đầy đủ thông tin lịch học')
      return
    }

    const startISO = new Date(`${date}T${startTime}:00.000Z`).toISOString()
    const endISO = new Date(`${date}T${endTime}:00.000Z`).toISOString()

    if (!classDetail?.id) {
      toast.error('Lớp không tồn tại')
      return
    }

    try {
      setLoading(true) // bật loading

      if (editMode && editingSchedule) {
        await updateClassSchedule(editingSchedule.id, {
          classId: Number(id),
          startTime: startISO,
          endTime: endISO,
          slotIndex,
        })
        toast.success('Cập nhật lịch học thành công')
      } else {
        await createClassSchedule({
          classId: classDetail.id,
          slotIndex,
          startTime: startISO,
          endTime: endISO,
        })
        toast.success('Thêm lịch học thành công')
      }

      queryClient.invalidateQueries({ queryKey: ['class-detail'] })
      resetForm()
    } catch (error) {
      if (error instanceof AxiosError) {
        toast.error(editMode ? 'Cập nhật lịch học thất bại' : 'Thêm lịch học thất bại', {
          description: error.response?.data?.message || 'Có lỗi xảy ra',
        })
      } else {
        toast.error('Có lỗi xảy ra', {
          description: 'Vui lòng thử lại sau',
        })
      }
    } finally {
      setLoading(false) // tắt loading
    }
  }

  const handleDeleteSchedule = async (id: number) => {
    try {
      await deleteClassSchedule(id)
      toast.success('Xóa lịch học thành công')
      queryClient.invalidateQueries({ queryKey: ['class-detail'] })
    } catch (error) {
      if (error instanceof AxiosError) {
        toast.error('Xóa lịch học thất bại', {
          description: error.response?.data?.message || 'Có lỗi xảy ra',
        })
      } else {
        toast.error('Xóa lịch học thất bại', {
          description: 'Vui lòng thử lại sau',
        })
      }
    }
  }

  const resetForm = () => {
    setDate('')
    setStartTime('')
    setEndTime('')
    setSlotIndex(0)
    setEditMode(false)
    setEditingSchedule(null)
    setShowInputs(false)
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <Button
          onClick={() => navigate('/lop-khai-giang')}
          variant="outline"
          className="mb-4 flex cursor-pointer items-center rounded-xl p-5"
        >
          <ChevronLeft className="rounded-full" />
          Quay lại
        </Button>
      </div>
      {/* Quản lý lịch học */}
      <div className="rounded-lg bg-white p-6 shadow-md">
        <h2 className="mb-6 text-xl font-semibold">
          Quản lý lịch học lớp: {classDetail?.className} - {classDetail?.certification?.certificateName} -{' '}
          {classDetail?.subject.subjectName}
        </h2>

        {showInputs && (
          <div className="mb-6 flex flex-col flex-wrap gap-4 md:flex-row">
            <div>
              <label className="mb-2 block text-sm font-medium">Buổi</label>
              <Input
                className="bg-gray-1 border-gray-2 h-[40px]"
                value={slotIndex === 0 ? 'Buổi mở đầu' : `Buổi ${slotIndex}`}
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium">Ngày bắt đầu</label>
              <DatePicker
                value={date}
                onChange={(date) => setDate(date || '')}
                className="bg-gray-1 border-gray-2 h-[40px]"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium">Thời gian bắt đầu</label>
              <ReactAccessibleTimePicker
                minuteStep={1}
                minutePlaceholder="MM"
                hourStep={1}
                hourPlaceholder="HH"
                popoverColumnHourTitle="Giờ"
                popoverColumnMinuteTitle="Phút"
                value={startTime ? { hour: startTime.split(':')[0], minute: startTime.split(':')[1] } : undefined}
                onChange={(time) => setStartTime(time.hour + ':' + time.minute)}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Thời gian kết thúc</label>
              <ReactAccessibleTimePicker
                minuteStep={1}
                minutePlaceholder="MM"
                hourStep={1}
                hourPlaceholder="HH"
                popoverColumnHourTitle="Giờ"
                popoverColumnMinuteTitle="Phút"
                value={endTime ? { hour: endTime.split(':')[0], minute: endTime.split(':')[1] } : undefined}
                onChange={(time) => setEndTime(time.hour + ':' + time.minute)}
              />
            </div>
            <div className="flex items-end gap-2">
              <Button onClick={handleSubmitSchedule} disabled={loading}>
                {loading ? 'Đang xử lý...' : editMode ? 'Cập nhật' : 'Thêm'}
              </Button>
              <Button variant="outline" onClick={resetForm}>
                Hủy
              </Button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((slot) => {
            const schedule = classDetail?.schedules?.find((s: ISchedule) => s.slotIndex === slot)
            const hasSchedule = !!schedule

            // Prepare display data safely
            const displayDate = schedule?.startTime ? dayjs.utc(schedule.startTime).format('DD/MM/YYYY') : '---'

            const displayStart = schedule?.startTime ? dayjs.utc(schedule.startTime).format('HH:mm') : '---'

            const displayEnd = schedule?.endTime ? dayjs.utc(schedule.endTime).format('HH:mm') : '---'
            return (
              <div
                key={slot}
                className={`rounded-xl border p-4 transition-all hover:-translate-y-1 hover:shadow-lg ${
                  hasSchedule ? 'border-border bg-card' : 'border-dashed border-gray-300 bg-gray-50'
                }`}
              >
                {/* Card Header */}
                <div className="mb-3 flex items-center justify-between">
                  <span
                    className={`text-lg font-semibold ${hasSchedule ? 'text-card-foreground' : 'text-muted-foreground'}`}
                  >
                    {slot === 0 ? 'Buổi mở đầu' : `Buổi ${slot}`}
                  </span>
                  <div className="flex items-center">
                    <TooltipProvider delayDuration={200}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-primary hover:bg-primary/10 h-8 w-8 rounded-full p-1"
                            onClick={() => handleEditSchedule(slot, schedule)}
                          >
                            {hasSchedule ? <Pencil className="h-4 w-4" /> : <Plus className="text-primary h-5 w-5" />}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{hasSchedule ? 'Sửa lịch học' : 'Thêm lịch học'}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>

                    {hasSchedule && (
                      <TooltipProvider delayDuration={200}>
                        <Tooltip>
                          <DeleteConfirm
                            deleteFn={() => handleDeleteSchedule(schedule.id)}
                            title="Xóa lịch học"
                            description="Bạn có chắc chắn muốn xóa lịch học này?"
                          >
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8 w-8 rounded-full p-1"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                          </DeleteConfirm>
                          <TooltipContent>
                            <p>Xóa lịch học</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className="space-y-2 border-t border-gray-200 pt-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Ngày:</span>
                    <span className="font-medium">{displayDate}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Bắt đầu:</span>
                    <span className="font-medium">{displayStart}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Kết thúc:</span>
                    <span className="font-medium">{displayEnd}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Danh sách học viên */}
      <StudentTable />
    </div>
  )
}
