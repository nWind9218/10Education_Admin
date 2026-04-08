import { Menu, LogOut } from 'lucide-react'
import { Button } from '../ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '../ui/sheet'
import { sidebarLinks } from './SidebarTabs'
import SidebarItem from './SidebarItem'
import { useLocation, useNavigate } from 'react-router'
import instance from '@/api/instance'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import LogoColor from '../Common/Logo/LogoColor'
import { useProfile } from '@/hooks/useProfile'

export default function MobileSidebar() {
  const location = useLocation()
  const { profile } = useProfile()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const handleLogout = async () => {
    try {
      await instance.post('/auth/logout')
      toast.success('Đăng xuất thành công')
      queryClient.clear()
      navigate('/dang-nhap')
    } catch (error) {
      if (error instanceof AxiosError) {
        toast.error('Đăng xuất thất bại', {
          description: error.response?.data?.message || 'Có lỗi xảy ra',
        })
      } else {
        toast.error('Đăng xuất thất bại', {
          description: 'Vui lòng thử lại sau',
        })
      }
    }
  }
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full" aria-label="Open menu">
          <Menu className="size-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80 p-0">
        <SheetHeader className="px-6 py-4">
          <SheetTitle className="flex items-center gap-3">
            <LogoColor className="h-10 w-30" />
          </SheetTitle>
        </SheetHeader>
        <div className="px-6 pb-6">
          <nav className="mt-2 grid gap-2 text-sm">
            {sidebarLinks
              .filter((item) => item.roles.includes(profile?.role)) // chỉ render link hợp lệ
              .map((item) => (
                <SidebarItem
                  key={item.id}
                  icon={item.icon}
                  label={item.label}
                  active={
                    location.pathname === item.link ||
                    (item.link.startsWith('/lop-khai-giang') && location.pathname === '/')
                  }
                  link={item.link}
                />
              ))}
          </nav>
          <div className="mt-6">
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="bg-btn hover:bg-btn-hover w-full justify-start rounded-2xl px-4 py-6 text-base font-medium text-white"
            >
              <LogOut className="mr-3 size-5" />
              Đăng xuất
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
