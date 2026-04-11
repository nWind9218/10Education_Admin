import { PopupProvider } from '@/context/popup-context'
import { useQuery } from '@tanstack/react-query'
import { Navigate } from 'react-router'
import OauthButtons from './components/oauth-buttons'
import FormContainer from '@/components/Form/FormContainer'
import { getSession } from '@/services/auth.service'
import Loading from '@/components/Common/Loading'

// Chỉ Đăng nhập bằng Google
export default function Page() {
  const { data: session, isLoading } = useQuery({
    queryKey: ['auth-session-login-page'],
    queryFn: getSession,
    retry: false,
    refetchOnWindowFocus: false,
  })

  if (isLoading) {
    return <Loading />
  }

  if (session?.user) {
    return <Navigate to="/" replace />
  }

  return (
    <FormContainer title="Đăng nhập" description="Đăng nhập bằng Google để tiếp tục">
      <PopupProvider>
        <OauthButtons />
      </PopupProvider>
    </FormContainer>
  )
}
