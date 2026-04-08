import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Link } from 'react-router'

const HowToEmbedMapDialog = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="link" size="sm" className="text-blue-500">
          Xem cách gắn bản đồ
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cách gắn bản đồ</DialogTitle>
        </DialogHeader>
        <DialogDescription>
          <p>
            1. Vào trang{' '}
            <Link to="https://www.google.com/maps/" className="text-primary underline" target="_blank">
              Google map
            </Link>{' '}
          </p>
          <p>2. Tìm kiếm trên Google map vị trí cần gắn bản đồ</p>
          <p>
            3. Chọn <span className="text-primary">Chia sẻ</span>
          </p>
          <p>
            4. Chọn Tab <span className="text-primary">Nhúng bản đồ</span>
          </p>
          <p>
            5. Chọn <span className="text-primary">Sao chép HTML</span>
          </p>
          <p>
            6. Quay lại và <span className="text-primary">dán HTML vừa copy</span> vào ô gắn Link Google map
          </p>
        </DialogDescription>
      </DialogContent>
    </Dialog>
  )
}

export default HowToEmbedMapDialog
