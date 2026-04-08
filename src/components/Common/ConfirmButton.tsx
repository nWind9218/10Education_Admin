import { useState } from 'react'
import { Button } from '../ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'

export default function ConfirmButton({
  confirmFn,
  title,
  description,
  children,
  variant = 'destructive',
  confirmText = 'Xóa',
}: {
  confirmFn: () => void
  title: string
  description: string
  children: React.ReactNode
  variant?: 'destructive' | 'default'
  confirmText?: string
}) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  const handleConfirm = () => {
    setIsConfirmOpen(false)
    confirmFn()
  }

  return (
    <Popover open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent align="end" className="p-4">
        <div className="space-y-2">
          <h4 className="text-lg font-medium">{title}</h4>
          <p className="text-muted-foreground">{description}</p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsConfirmOpen(false)}>
              Hủy
            </Button>
            <Button variant={variant} onClick={handleConfirm}>
              {confirmText}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
