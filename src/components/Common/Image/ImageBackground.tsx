import './bg-img.css'
import { cn } from '@/utils'

const ImageBackground = ({ coverImg, className }: { coverImg: string; className?: string }) => {
  return <img loading="lazy" decoding="async" src={coverImg} className={cn('bg-img', className)} alt="Cover Image" />
}

export default ImageBackground
