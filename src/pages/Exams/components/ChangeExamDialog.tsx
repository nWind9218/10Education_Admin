import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog'
import { SelectTrigger, SelectValue, SelectContent, SelectItem, Select } from '@/components/ui/select'
import { IExamLocation, IExamSession } from '@/types'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import instance from '@/api/instance'
import { AxiosError } from 'axios'
dayjs.extend(utc)

const ChangeExamDialog = ({
  examId,
  open,
  setOpen,
  examSessions,
  examLocations,
  registrationId,
}: {
  examId: number | null
  open: boolean
  setOpen: (open: boolean) => void
  examSessions: IExamSession[]
  examLocations: IExamLocation[]
  registrationId: number | null
}) => {
  const [selectedLocationId, setSelectedLocationId] = useState<number | null>(null)
  const [selectedExamSessionId, setSelectedExamSessionId] = useState<number | null>(null)
  const handleChangeLocation = (locationId: number) => {
    setSelectedLocationId(locationId)
    setSelectedExamSessionId(null)
  }

  const filteredExamSessions = useMemo(() => {
    return examSessions.filter((examItem: IExamSession) => examItem.examLocationId === selectedLocationId)
  }, [examSessions, selectedLocationId])

  const warningMessage = () => {
    if (!selectedLocationId) {
      toast.warning('Vui lòng chọn khu vực thi trước')
    }
  }

  const queryClient = useQueryClient()

  const { mutate: changeExam } = useMutation({
    mutationFn: async ({
      examId,
      selectedExamSessionId,
      registrationId,
    }: {
      examId: number
      selectedExamSessionId: number
      registrationId: number
    }) => {
      const response = await instance.patch(`/exam-sessions/modify/user-exam-session`, {
        currentExamSessionId: examId,
        toExamSessionId: selectedExamSessionId,
        registrationId: registrationId,
      })
      return response.data
    },
    onSuccess: () => {
      toast.success('Thay đổi ca thi thành công')
      queryClient.invalidateQueries({ queryKey: ['exam-registrations'] })
    },
    onError: (error: AxiosError<{ message: string }>) => {
      if (error instanceof AxiosError) {
        toast.error('Thay đổi ca thi thất bại', {
          description: error.response?.data?.message || 'Có lỗi xảy ra',
        })
      } else {
        toast.error('Thay đổi ca thi thất bại', {
          description: 'Vui lòng thử lại sau',
        })
      }
    },
  })

  const handleChangeExam = () => {
    if (!registrationId) {
      toast.warning('Vui lòng chọn học viên trước')
      return
    }
    if (!examId) {
      toast.warning('Vui lòng chọn ca thi trước')
      return
    }
    if (!selectedExamSessionId) {
      toast.warning('Vui lòng chọn ca thi mới')
      return
    }
    changeExam({ examId, selectedExamSessionId, registrationId })
    setSelectedLocationId(null)
    setSelectedExamSessionId(null)

    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Thay đổi ca thi</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4">
          <Select onValueChange={(value) => handleChangeLocation(Number(value))}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Chọn khu vực thi" />
            </SelectTrigger>
            <SelectContent>
              {examLocations?.map((locationItem: IExamLocation) => (
                <SelectItem key={locationItem.id} value={locationItem.id.toString()}>
                  {locationItem.city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-4">
          <Select onValueChange={(value) => setSelectedExamSessionId(Number(value))}>
            <SelectTrigger
              disabled={!selectedLocationId}
              className="w-full"
              onClick={() => {
                warningMessage()
              }}
            >
              <SelectValue placeholder="Chọn ca thi" />
            </SelectTrigger>
            <SelectContent>
              {filteredExamSessions?.map((examItem: IExamSession) => (
                <SelectItem key={examItem.id} value={examItem.id.toString()}>
                  Ca {examItem.slot}: {examItem.period} - {dayjs.utc(examItem.startTime).format('DD/MM/YYYY')} (
                  {dayjs.utc(examItem.startTime).format('HH')}h{dayjs.utc(examItem.startTime).format('mm')}-
                  {dayjs.utc(examItem.endTime).format('HH')}h{dayjs.utc(examItem.endTime).format('mm')})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Hủy</Button>
          </DialogClose>
          <Button type="button" onClick={handleChangeExam}>
            Lưu thay đổi
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
export default ChangeExamDialog
