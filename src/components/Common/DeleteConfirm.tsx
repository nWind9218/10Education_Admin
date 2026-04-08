import { useState } from 'react'
import { Button } from '../ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'

export default function DeleteConfirm({
  deleteFn,
  title,
  description,
  children,
  variant = 'destructive',
  confirmText = 'Xóa',
  disabled = false,
}: {
  deleteFn: () => void
  title: string
  description: string
  children: React.ReactNode
  variant?: 'destructive' | 'default'
  confirmText?: string
  disabled?: boolean
}) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)

  const handleDelete = () => {
    setIsDeleteOpen(false)
    deleteFn()
  }

  return (
    <Popover open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent align="end" className="p-4">
        <div className="space-y-2">
          <h4 className="text-lg font-medium">{title}</h4>
          <p className="text-muted-foreground">{description}</p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>
              Hủy
            </Button>
            <Button variant={variant} onClick={handleDelete} disabled={disabled}>
              {confirmText}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
