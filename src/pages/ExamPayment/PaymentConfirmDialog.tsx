'use client'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
type PaymentConfirmDialogProps = {
  row: any
  trigger: React.ReactNode
  confirmFn: (code: string, paidAmount: number) => void
  title: string
  description?: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PaymentConfirmDialog({
  row,
  trigger,
  confirmFn,
  title,
  description,
  open,
  onOpenChange,
}: PaymentConfirmDialogProps) {
  const form = useForm({
    defaultValues: {
      paidAmount: 0,
    },
  })

  const handleConfirm = () => {
    if (+form.getValues('paidAmount') <= 0) {
      toast.error('Số tiền đã trả phải lớn hơn 0')
      return
    }

    confirmFn(row.order.code, +form.getValues('paidAmount'))
    form.reset()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleConfirm)}>
            {/* Thông tin học viên */}
            {description && <h3 className="mb-2 font-semibold">{description}</h3>}
            <FormField
              control={form.control}
              name="paidAmount"
              rules={{
                required: 'Vui lòng nhập số tiền',
                min: { value: 1, message: 'Số tiền phải lớn hơn 0' },
                pattern: {
                  value: /^[0-9]+$/, // chỉ cho phép số nguyên dương
                  message: 'Số tiền phải là số nguyên',
                },
              }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Số tiền đã trả</FormLabel>
                  <FormControl>
                    <Input type="number" step="any" min={1} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="mt-4" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Đang xử lý...' : 'Xác nhận thanh toán'}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
