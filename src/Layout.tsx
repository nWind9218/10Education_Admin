import { useState } from 'react'
import { LogOut, Menu, User, ChevronDown } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import MobileSidebar from './components/Sidebar/MobileSidebar'
import SidebarItem from './components/Sidebar/SidebarItem'
import { sidebarLinks } from './components/Sidebar/SidebarTabs'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { useProfile } from '@/hooks/useProfile'
import instance from './api/instance'
import { toast } from 'sonner'
import { SidebarFooter } from './components/ui/sidebar'
import { PopupProvider } from './context/popup-context'
import { SidebarProvider } from './components/ui/sidebar'
import Loading from './components/Common/Loading'
import { DropdownMenuLabel } from './components/ui/dropdown-menu'
import { DropdownMenuSeparator } from './components/ui/dropdown-menu'
import NavUser from './components/Sidebar/NavUser'
import LogoColor from './components/Common/Logo/LogoColor'
import { useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const { profile } = useProfile()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<AxiosError | null>(null)
  const queryClient = useQueryClient()

  const handleLogout = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const res = await instance.post('/auth/logout')
      if (res.status === 200) {
        toast.success('Đăng xuất thành công')
        queryClient.removeQueries({ queryKey: ['profile'] })
        queryClient.clear()
        navigate('/dang-nhap')
      } else {
        toast.error('Đăng xuất thất bại')
        setError(res.data?.message)
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      {/* Modern Glass Header */}
      <header className="sticky top-0 z-50 border-b border-slate-200/60 bg-white/80 shadow-sm backdrop-blur-xl">
        <div className="flex items-center justify-between px-4 py-3 md:px-6 md:py-4">
          <div className="flex items-center gap-4">
            {/* Elegant Toggle Button */}
            <Button
              variant="ghost"
              size="icon"
              className="hidden h-9 w-9 rounded-xl bg-slate-100/70 text-slate-700 transition-all duration-200 hover:scale-105 hover:bg-slate-200/80 hover:text-slate-900 md:flex"
              aria-label="Toggle sidebar"
              onClick={() => setCollapsed(!collapsed)}
            >
              <Menu className="h-5 w-5" />
            </Button>

            {/* Mobile Sidebar */}
            <div className="md:hidden">
              <MobileSidebar />
            </div>

            {/* Logo with hover effect */}
            <div className="cursor-pointer transition-transform hover:scale-105" onClick={() => navigate('/')}>
              <LogoColor className="h-10 w-32" />
            </div>
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-3">
            {/* Enhanced User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="flex h-10 items-center gap-3 rounded-2xl border-slate-200/60 bg-white/90 px-3 shadow-sm transition-all duration-200 hover:scale-[1.02] hover:bg-white hover:shadow-md"
                  aria-label="Open user menu"
                >
                  <div className="bg-btn flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-r shadow-sm">
                    <User className="h-4 w-4 text-white" />
                  </div>
                  <div className="hidden items-center gap-2 sm:flex">
                    <div className="text-left">
                      <p className="text-sm leading-none font-medium text-slate-900">{profile?.fullName ?? 'User'}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{profile?.role ?? 'Member'}</p>
                    </div>
                    <ChevronDown className="h-3 w-3 text-slate-400" />
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 border-slate-200/60 bg-white/95 backdrop-blur-sm">
                <DropdownMenuLabel className="text-slate-700">Tài khoản của bạn</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-slate-200/60" />
                <DropdownMenuItem
                  onClick={() => navigate('/tai-khoan')}
                  className="cursor-pointer transition-colors hover:bg-slate-50"
                >
                  <User className="mr-2 h-4 w-4 text-slate-500" />
                  <span>Hồ sơ cá nhân</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-slate-200/60" />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="cursor-pointer text-red-600 transition-colors hover:bg-red-50 hover:text-red-700"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Đăng xuất</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex h-[calc(100vh-73px)] overflow-hidden">
        {/* Modern Sidebar */}
        <aside
          className={`hidden flex-col border-r border-slate-200/60 bg-white/60 backdrop-blur-sm transition-all duration-300 ease-in-out md:flex ${
            collapsed ? 'w-16' : 'w-64 xl:w-72'
          }`}
          aria-label="Sidebar"
        >
          {/* Sidebar Content */}
          <div className="flex h-full flex-col">
            {/* Navigation */}
            <nav className={`flex-1 space-y-2 px-3 py-6 ${collapsed ? 'px-2' : ''}`}>
              {sidebarLinks
                .filter((item) => item.roles.includes(profile?.role))
                .map((item) => (
                  <div
                    key={item.id}
                    className={`group relative ${
                      location.pathname === item.link ||
                      (item.link.startsWith('/lop-khai-giang') && location.pathname === '/')
                        ? 'rounded-xl bg-gradient-to-r from-blue-50 to-purple-50'
                        : ''
                    }`}
                  >
                    <SidebarItem
                      icon={item.icon}
                      label={item.label}
                      active={
                        location.pathname === item.link ||
                        (item.link.startsWith('/lop-khai-giang') && location.pathname === '/')
                      }
                      collapsed={collapsed}
                      link={item.link}
                    />
                  </div>
                ))}
            </nav>

            {/* Sidebar Footer */}
            <div className="border-t border-slate-200/60 p-3">
              <PopupProvider>
                <SidebarProvider className="min-h-0 justify-center p-0">
                  <SidebarFooter className="p-0">
                    {profile && <NavUser user={profile} isCollapsed={collapsed} onLogOut={handleLogout} />}
                  </SidebarFooter>
                </SidebarProvider>
              </PopupProvider>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-hidden bg-gradient-to-br from-slate-50/50 to-white">
          {isLoading ? (
            <div className="flex h-full items-center justify-center bg-white/50 backdrop-blur-sm">
              <div className="space-y-4 text-center">
                <Loading />
                <p className="text-sm text-slate-600">Đang tải...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex h-full items-center justify-center">
              <div className="space-y-4 rounded-2xl border border-slate-200/60 bg-white/80 p-8 text-center shadow-lg backdrop-blur-sm">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                  <svg className="h-8 w-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-slate-900">Có lỗi xảy ra</h3>
                <p className="text-slate-600">{error?.message || 'Không thể tải thông tin'}</p>
                <Button
                  onClick={() => window.location.reload()}
                  className="rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 px-6 text-white hover:from-blue-600 hover:to-purple-700"
                >
                  Thử lại
                </Button>
              </div>
            </div>
          ) : (
            <section className="h-full overflow-y-auto">
              {/* Content with subtle background pattern */}
              <div className="min-h-full">
                <Outlet />
              </div>
            </section>
          )}
        </main>
      </div>
    </main>
  )
}
