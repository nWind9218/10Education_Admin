import { cn } from '@/utils'

const LogoColor = ({ className }: { className?: string }) => {
  return (
    <div className={cn('relative h-10 w-20', className)}>
      <img src="/logo1.png" alt="10Education logo" loading="lazy" decoding="async" className="h-full w-full object-cover" />
    </div>
  )
}

export default LogoColor
