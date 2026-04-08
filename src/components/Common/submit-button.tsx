'use client'
import { Loader2 } from 'lucide-react'
import { useFormState } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import { cn } from '@/utils'

function Loader({ text }: { readonly text: string }) {
  return (
    <div className="flex items-center space-x-2">
      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      <p>{text}</p>
    </div>
  )
}

interface SubmitButtonProps {
  text: string
  loadingText: string
  className?: string
  loading?: boolean
}

export function SubmitButton({ text, loadingText, loading, className }: Readonly<SubmitButtonProps>) {
  // Sử dụng useFormState để lấy trạng thái của form
  const status = useFormState()

  return (
    <Button
      type="submit"
      aria-disabled={status.isSubmitting || loading}
      disabled={status.isSubmitting || loading}
      className={cn(className + ' cursor-pointer')}
    >
      {status.isSubmitting || loading ? <Loader text={loadingText} /> : text}
    </Button>
  )
}
