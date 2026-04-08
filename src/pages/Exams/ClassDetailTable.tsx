'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Pencil, Trash2, Eye, ChevronDown } from 'lucide-react'

export default function ClassDetailTable() {
  const [search, setSearch] = useState('')

  const data = Array.from({ length: 10 }).map((_, idx) => ({
    id: idx + 1,
    name: 'Lorem ipsum dolor amit',
    email: 'amit@gmail.com',
    gender: 'NNN',
    birthday: 'dd/mm/yyyy',
  }))

  return (
    <main className="border-gray-2 rounded-lg border bg-white p-6">
      <h2 className="mb-4 text-center text-lg font-semibold">Danh sách chi tiết lớp học</h2>

      <div className="mb-4 flex items-center justify-end gap-2">
        <Input
          placeholder="Tìm kiếm..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              Lọc theo <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Email</DropdownMenuItem>
            <DropdownMenuItem>Giới tính</DropdownMenuItem>
            <DropdownMenuItem>Ngày sinh</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="overflow-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="border p-2">STT</th>
              <th className="border p-2">Họ và tên</th>
              <th className="border p-2">Email</th>
              <th className="border p-2">Giới tính</th>
              <th className="border p-2">Ngày sinh</th>
              <th className="border p-2">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item, idx) => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="border p-2">{idx + 1}</td>
                <td className="max-w-[150px] truncate border p-2">{item.name}</td>
                <td className="max-w-[180px] truncate border p-2">{item.email}</td>
                <td className="border p-2">{item.gender}</td>
                <td className="border p-2">{item.birthday}</td>
                <td className="border p-2">
                  <div className="flex gap-2">
                    <button className="rounded p-1 hover:bg-gray-100">
                      <Eye className="h-4 w-4" />
                    </button>
                    <button className="rounded p-1 hover:bg-gray-100">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button className="rounded p-1 hover:bg-gray-100">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}
