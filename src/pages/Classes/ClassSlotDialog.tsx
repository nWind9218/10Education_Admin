import { Button } from '@/components/ui/button'
import { DialogTrigger, DialogContent, Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Edit, Trash2, Check, CalendarPlus } from 'lucide-react'
import { useState } from 'react'

export default function ClassSlotDialog({ name, class_schedule }: { name: string; class_schedule: string[] }) {
  const [tableData, setTableData] = useState(
    Array(9)
      .fill(null)
      .map((_, index) => ({
        stt: index + 1,
        date: 'dd/mm/yyyy',
        startTime: '00:00',
        endTime: '00:00',
      })),
  )

  const [editingRow, setEditingRow] = useState<number | null>(null)
  const [rowDraft, setRowDraft] = useState({ date: '', startTime: '', endTime: '' })

  const handleEdit = (index: number) => {
    setEditingRow(index)
    setRowDraft({
      date: tableData[index].date,
      startTime: tableData[index].startTime,
      endTime: tableData[index].endTime,
    })
  }

  const handleSave = (index: number) => {
    const updated = [...tableData]
    updated[index] = {
      ...updated[index],
      ...rowDraft,
    }
    setTableData(updated)
    setEditingRow(null)
  }

  const handleChange = (field: string, value: string) => {
    setRowDraft((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-1">
          <CalendarPlus className="h-4 w-4" />
        </Button>
      </DialogTrigger>

      <DialogContent className={`scrollbar max-h-screen overflow-y-scroll md:min-w-[750px]`}>
        {/* Modal Header */}
        <div className="border-gray-2 border-b p-6">
          <h2 className="mb-4 text-lg font-semibold text-[#383838]">Quản lý lịch học {name}</h2>

          {/* Filter Controls */}
          <div className="flex flex-col items-center gap-4 md:flex-row">
            <Input placeholder="Chọn ngày" className="flex-1" />
            <Input placeholder="Chọn giờ bắt đầu" className="flex-1" />
            <Input placeholder="Chọn giờ kết thúc" className="flex-1" />
            <Button className="">Thêm</Button>
          </div>
        </div>

        {/* Table */}
        <div className="max-h-96 overflow-auto">
          <table className="w-full min-w-[500px] md:min-w-[750px]">
            <thead className="bg-gray-1 border-gray-2 border-b">
              <tr>
                <th className="p-4 text-left text-sm font-medium">STT</th>
                <th className="p-4 text-left text-sm font-medium">Ngày</th>
                <th className="p-4 text-left text-sm font-medium">Giờ bắt đầu</th>
                <th className="p-4 text-left text-sm font-medium">Giờ kết thúc</th>
                <th className="p-4 text-left text-sm font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {tableData.map((row, index) => (
                <tr key={index} className="hover:bg-gray-1 border-gray-2 border-b">
                  <td className="text-table-text p-4 text-sm">{row.stt}</td>

                  {editingRow === index ? (
                    <>
                      <td className="p-4">
                        <Input value={rowDraft.date} onChange={(e) => handleChange('date', e.target.value)} />
                      </td>
                      <td className="p-4">
                        <Input value={rowDraft.startTime} onChange={(e) => handleChange('startTime', e.target.value)} />
                      </td>
                      <td className="p-4">
                        <Input value={rowDraft.endTime} onChange={(e) => handleChange('endTime', e.target.value)} />
                      </td>
                      <td className="p-4">
                        <button className="hover:bg-gray-2 rounded p-1" onClick={() => handleSave(index)}>
                          <Check className="h-4 w-4 text-green-500" />
                        </button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="text-table-text p-4 text-sm">{row.date}</td>
                      <td className="text-table-text p-4 text-sm">{row.startTime}</td>
                      <td className="text-table-text p-4 text-sm">{row.endTime}</td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <button className="hover:bg-gray-2 rounded p-1" onClick={() => handleEdit(index)}>
                            <Edit className="h-4 w-4 text-[#959595]" />
                          </button>
                          <button className="hover:bg-gray-2 rounded p-1">
                            <Trash2 className="h-4 w-4 text-[#959595]" />
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DialogContent>
    </Dialog>
  )
}
