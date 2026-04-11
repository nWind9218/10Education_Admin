import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { usePopup } from '@/context/popup-context'
import { signInGoogle } from '@/services/auth.service'
import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { AxiosError } from 'axios'
import GoogleIcon from '@/components/Icons/GoogleIcon'

const OauthButtons = () => {
  const { show } = usePopup()
  const [loading, setLoading] = useState(false)

  const handleGoogleLogin = async () => {
    setLoading(true)
    try {
      const data = await signInGoogle(window.location.origin)

      if (!data?.url) {
        toast.error('Đăng nhập thất bại')
        return
      }

      show('Đang chuyển sang Google để đăng nhập...')
      window.location.href = data.url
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
      <Button
        type="button"
        onClick={handleGoogleLogin}
        disabled={loading}
        variant="outline"
        className="h-12 w-full max-w-sm rounded-xl border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
      >
        {loading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Đang chuyển hướng...
          </>
        ) : (
          <>
            <GoogleIcon className="h-5 w-5" />
            Đăng nhập với Google
          </>
        )}
      </Button>

    </div>
  )
}

export default OauthButtons
