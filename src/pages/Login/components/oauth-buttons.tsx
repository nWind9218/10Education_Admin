import { CredentialResponse, GoogleLogin } from '@react-oauth/google'
import { toast } from 'sonner'
import { usePopup } from '@/context/popup-context'
import { loginGoogleService } from '@/services/auth.service'
import { useNavigate } from 'react-router'
import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { AxiosError } from 'axios'
import { useQueryClient } from '@tanstack/react-query'

const OauthButtons = () => {
  const { show } = usePopup()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [loading, setLoading] = useState(false)

  const handleGoogleLogin = async (credentialResponse: CredentialResponse) => {
    setLoading(true)
    try {
      if (!credentialResponse.credential) {
        toast.error('Đăng nhập thất bại')
        setLoading(false)
        return
      }

      await loginGoogleService({
        accessToken: credentialResponse.credential,
      })
      queryClient.removeQueries({ queryKey: ['profile'] })
      queryClient.clear()

      toast.success('Đăng nhập thành công')
      show('Đang đưa bạn về trang chủ…')
      navigate('/')
    } catch (error) {
      if (error instanceof AxiosError) {
        toast.error('Đăng nhập thất bại', {
          description: error.response?.data?.message || 'Có lỗi xảy ra',
        })
      } else {
        toast.error('Đăng nhập thất bại', {
          description: 'Vui lòng thử lại sau',
        })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative flex items-center justify-center">
      <div className={loading ? 'pointer-events-none opacity-50' : ''}>
        <GoogleLogin
          onSuccess={(response: CredentialResponse) => {
            handleGoogleLogin(response)
          }}
          onError={() => {
            toast.error('Hủy đăng nhập')
          }}
        />
      </div>

      {loading && (
        <div className="absolute flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-gray-600" />
        </div>
      )}
    </div>
  )
}

export default OauthButtons
