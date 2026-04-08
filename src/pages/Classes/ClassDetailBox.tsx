import CopyButton from '@/components/Common/CopyButton'
import { Input } from '@/components/ui/input'
import { IClass } from '@/types'

const ClassDetailBox = ({ classDetail, isEdit }: { classDetail: IClass; isEdit: boolean }) => {
  if (!classDetail) return <div>Đang tải...</div>
  return (
    <div className="grid grid-cols-2 gap-6">
      <div className="space-y-4">
        <div>
          <label className="mb-2 block text-sm font-medium text-[#383838]">Tên lớp</label>
          <Input disabled placeholder="Nhập tên lớp" className="" value={classDetail.className || ''} />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-[#383838]">Học phí</label>
          <Input disabled placeholder="Nhập học phí" className="" value={classDetail.fee || ''} />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-[#383838]">Môn học</label>
          <Input disabled placeholder="Môn học" className="" value={classDetail.subject.subjectName || ''} />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-[#383838]">Chứng chỉ</label>
          <Input
            disabled
            placeholder="Chứng chỉ"
            className=""
            value={classDetail.certification.certificateName || ''}
          />
        </div>
      </div>

      <div className="space-y-4">
        <div className="">
          <label className="mb-2 block text-sm font-medium text-[#383838]">Link zoom</label>
          <div className="relative">
            <Input disabled placeholder="Link zoom" className="pr-10" value={classDetail.linkMeeting || ''} />
            <CopyButton value={classDetail.linkMeeting || ''} />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-[#383838]">Link group lớp</label>
          <div className="relative">
            <Input disabled placeholder="Link group lớp" className="pr-10" value={classDetail.linkGroup || ''} />
            <CopyButton value={classDetail.linkGroup || ''} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default ClassDetailBox
