import Loading from '@/components/Common/Loading'
import { useProfile } from '@/hooks/useProfile'
import { Navigate, Outlet, useLocation } from 'react-router'

export default function PrivateRoute() {
  const { profile, isLoading } = useProfile()
  const location = useLocation()

  if (isLoading) {
    return <Loading />
  }

  if (!profile) {
    return <Navigate to="/dang-nhap" replace />
  }

  const allowedRoles = ['ADMIN', 'MODERATOR', 'SALE', 'ACCOUNTANT']

  if (!allowedRoles.includes(profile.role)) {
    return <Navigate to="/dang-nhap" replace />
  }

  if (profile.role === 'ACCOUNTANT' && location.pathname === '/') {
    return <Navigate to="/thanh-toan" replace />
  }

  return <Outlet />
}
