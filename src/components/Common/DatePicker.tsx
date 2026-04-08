'use client'

import { useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/utils'

export default function DatePicker({
  value,
  onChange,
  className,
  disabled,
  minDate,
  maxDate,
  placeholder,
}: {
  value?: string
  onChange?: (date: string) => void
  className?: string
  disabled?: boolean
  minDate?: Date
  maxDate?: Date
  placeholder?: string
}) {
  const [open, setOpen] = useState(false)

  // Nếu không truyền minDate thì default = hôm nay
  const effectiveMinDate = minDate ?? new Date(new Date().setHours(0, 0, 0, 0))

  return (
    <div className="flex flex-col gap-3">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" id="date" className={cn('w-48 justify-between font-normal', className)}>
            {value ? new Date(value).toLocaleDateString() : placeholder || 'Chọn ngày'}
            <CalendarDays className="size-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
          <Calendar
            mode="single"
            disabled={disabled ? () => true : undefined}
            modifiers={{
              disabled: (date) => {
                if (date < effectiveMinDate) return true
                if (maxDate && date > maxDate) return true
                return false
              },
            }}
            endMonth={new Date(2050, 11)} // Đến năm 2050
            selected={value ? new Date(value) : undefined}
            captionLayout="dropdown"
            onSelect={(date) => {
              if (date) {
                const localDate = date.toLocaleDateString('sv-SE') // ex: 2025-08-26
                onChange?.(localDate)
              } else {
                onChange?.('')
              }
              setOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}
