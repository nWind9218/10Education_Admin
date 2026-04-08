import { Button } from '../ui/button'
import { ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router'
import { cn } from '@/utils'

const GoBackButton = ({ className, url }: { className?: string, url?: string }) => {
  const navigate = useNavigate()
  return (
    <Button
      onClick={() => url ? navigate(url) : navigate(-1)}
      variant="outline"
      className={cn('flex cursor-pointer items-center rounded-xl p-5', className)}
    >
      <ChevronLeft className="rounded-full" />
      Quay lại
    </Button>
  )
}

export default GoBackButton
