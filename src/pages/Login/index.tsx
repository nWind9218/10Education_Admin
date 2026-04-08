import { PopupProvider } from '@/context/popup-context'
import { GoogleOAuthProvider } from '@react-oauth/google'
import OauthButtons from './components/oauth-buttons'
import FormContainer from '@/components/Form/FormContainer'

// Chỉ Đăng nhập bằng Google
export default function Page() {
  return (
    <FormContainer title="Đăng nhập" description="Đăng nhập bằng Google để tiếp tục">
      <PopupProvider>
        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID as string}>
          <OauthButtons />
        </GoogleOAuthProvider>
      </PopupProvider>
    </FormContainer>
  )
}
