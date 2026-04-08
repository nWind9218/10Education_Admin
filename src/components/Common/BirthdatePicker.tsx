'use client'

import { useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/utils/cn'

export default function BirthdatePicker({
  value,
  onChange,
  className,
}: {
  value?: Date
  onChange?: (date: Date | undefined) => void
  className?: string
}) {
  const [open, setOpen] = useState(false)

  // ngày hôm nay
  const today = new Date()
  // ngày tối đa (18 năm trước)
  const maxDate = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate())
  // ngày tối thiểu (1900-01-01)
  const minDate = new Date('1900-01-01')

  return (
    <div className="flex flex-col gap-3">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            id="date"
            className={cn('border-input w-48 justify-between font-normal', className)}
          >
            {value ? value.toLocaleDateString() : 'Chọn ngày sinh'}
            <CalendarDays className="size-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
          <Calendar
            mode="single"
            modifiers={{
              disabled: (date) => date > maxDate || date < minDate,
            }}
            selected={value}
            // 👇 nếu chưa có value, focus thẳng vào maxDate (18 năm trước)
            defaultMonth={value ?? maxDate}
            captionLayout="dropdown"
            onSelect={(date) => {
              onChange?.(date)
              setOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}
