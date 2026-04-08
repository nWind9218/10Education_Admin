import { Button } from '@/components/ui/button'
import { useNavigate } from 'react-router'

export const NotFound = () => {
  const navigate = useNavigate()
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-center text-4xl font-bold">Trang không tồn tại</h1>
      <p className="text-center text-2xl">Trang bạn đang tìm kiếm không tồn tại.</p>
      <Button onClick={() => navigate('/')} className="rounded-xl px-10 py-8 text-center text-2xl">
        Quay về trang chủ
      </Button>
    </div>
  )
}
