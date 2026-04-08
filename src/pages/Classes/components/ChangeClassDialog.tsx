import instance from '@/api/instance'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog'
import { SelectTrigger, SelectValue, SelectContent, SelectItem, Select } from '@/components/ui/select'
import { getRelevantClasses } from '@/services/class.service'
import { IClass } from '@/types'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { useState } from 'react'
import { toast } from 'sonner'

const ChangeClassDialog = ({
  registrationId,
  open,
  setOpen,
  classId,
}: {
  registrationId: number | null
  open: boolean
  setOpen: (open: boolean) => void
  classId: number
}) => {
  const [selectedClassId, setSelectedClassId] = useState<number | null>(null)
  const { data: classes } = useQuery({
    queryKey: ['available-classes', classId],
    queryFn: () => getRelevantClasses(classId),
    enabled: open,
  })
  const queryClient = useQueryClient()

  const { mutate: changeClass } = useMutation({
    mutationFn: async ({
      classId,
      selectedClassId,
      registrationId,
    }: {
      classId: number
      selectedClassId: number
      registrationId: number
    }) => {
      const response = await instance.patch(`/classes/modify/user-class`, {
        currentClassId: classId,
        toClassId: selectedClassId,
        registrationId: registrationId,
      })
      return response.data
    },
    onSuccess: () => {
      toast.success('Thay đổi lớp thành công')
      queryClient.invalidateQueries({ queryKey: ['class-registrations'] })
    },
    onError: (error: AxiosError<{ message: string }>) => {
      if (error instanceof AxiosError) {
        toast.error('Thay đổi lớp thất bại', {
          description: error.response?.data?.message || 'Có lỗi xảy ra',
        })
      } else {
        toast.error('Thay đổi lớp thất bại', {
          description: 'Vui lòng thử lại sau',
        })
      }
    },
  })
  const handleChangeClass = () => {
    if (!registrationId) {
      toast.error('Vui lòng chọn học viên trước')
      return
    }
    if (!selectedClassId) {
      toast.error('Vui lòng chọn lớp mới')
      return
    }
    changeClass({ classId, selectedClassId, registrationId })
    setOpen(false)
    setSelectedClassId(null)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Thay đổi lớp</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4">
          <Select onValueChange={(value) => setSelectedClassId(Number(value))}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Chọn lớp" />
            </SelectTrigger>
            <SelectContent>
              {classes?.data?.data?.map((classItem: IClass) => (
                <SelectItem key={classItem.id} value={classItem.id.toString()}>
                  {classItem.className} - {classItem.subject.subjectName} - {classItem.certification.certificateName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Hủy</Button>
          </DialogClose>
          <Button type="button" onClick={handleChangeClass}>
            Lưu thay đổi
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
export default ChangeClassDialog
