import Loading from '@/components/Common/Loading'
import { useProfile } from '@/hooks/useProfile'
import { Navigate, Outlet } from 'react-router'

interface RoleRouteProps {
  allowedRoles: string[] // danh sách role được phép vào
}

export default function RoleRoute({ allowedRoles }: RoleRouteProps) {
  const { profile, isLoading } = useProfile({ redirect: false })

  if (isLoading) {
    return <Loading />
  }

  if (!profile) {
    return <Navigate to="/dang-nhap" replace />
  }

  // Nếu là USER thì đá về 10education.vn luôn
  if (profile.role === 'USER') {
    window.location.href = 'https://10education.vn'
    return null
  }

  // Nếu role user không nằm trong allowedRoles thì đá về dang nhap
  if (!allowedRoles.includes(profile.role)) {
    return <Navigate to="/dang-nhap" replace />
  }

  return <Outlet />
}

