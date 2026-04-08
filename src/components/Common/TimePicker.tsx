import { Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { cn } from '@/utils'
import { useEffect, useState } from 'react'

export default function TimePicker({
  value,
  onChange,
  className,
  disabled,
}: {
  value?: string
  onChange?: (time: string) => void
  className?: string
  disabled?: boolean
}) {
  const [time, setTime] = useState<string>(value || '')

  const [isOpen, setIsOpen] = useState(false)

  const hours = Array.from({ length: 24 }, (_, i) => i) // 0 → 23
  const minutes = Array.from({ length: 60 }, (_, i) => i) // 0 → 59

  const [hour, setHour] = useState<number | null>(null)
  const [minute, setMinute] = useState<number | null>(null)

  useEffect(() => {
    if (hour !== null && minute !== null) {
      const formatted = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
      setTime(formatted)
      onChange?.(formatted)
    }
  }, [hour, minute])

  useEffect(() => {
    if (value) {
      const [h, m] = value.split(':').map(Number)
      setHour(h)
      setMinute(m)
      setTime(value)
    }
  }, [value])

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'w-full justify-between text-left font-normal',
            !time && 'text-muted-foreground',
            className,
            disabled && 'opacity-50',
          )}
        >
          {time || <span>HH:mm</span>}
          <Clock className="ml-2 h-4 w-4 opacity-70" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <div className="flex flex-col divide-y sm:h-[300px] sm:flex-row sm:divide-x sm:divide-y-0">
          {/* Hours */}
          <ScrollArea className="w-64 sm:w-auto">
            <div className="flex p-2 sm:flex-col">
              <div className="rounded-md bg-gray-100 p-2 text-center text-sm font-medium">Giờ</div>

              {hours.map((h) => (
                <Button
                  key={h}
                  size="icon"
                  variant={hour === h ? 'default' : 'ghost'}
                  className="aspect-square shrink-0 sm:w-full"
                  onClick={() => setHour(h)}
                  disabled={disabled}
                >
                  {h.toString().padStart(2, '0')}
                </Button>
              ))}
            </div>
            <ScrollBar orientation="horizontal" className="sm:hidden" />
          </ScrollArea>

          {/* Minutes */}
          <ScrollArea className="w-64 sm:w-auto">
            <div className="flex p-2 sm:flex-col">
              <div className="rounded-md bg-gray-100 p-2 text-center text-sm font-medium">Phút</div>
              {minutes.map((m) => (
                <Button
                  key={m}
                  size="icon"
                  variant={minute === m ? 'default' : 'ghost'}
                  className="aspect-square shrink-0 sm:w-full"
                  onClick={() => setMinute(m)}
                  disabled={disabled}
                >
                  {m.toString().padStart(2, '0')}
                </Button>
              ))}
            </div>
            <ScrollBar orientation="horizontal" className="sm:hidden" />
          </ScrollArea>
        </div>
      </PopoverContent>
    </Popover>
  )
}
