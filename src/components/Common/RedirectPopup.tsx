'use client'

interface RedirectPopupProps {
  show: boolean
  text: string
}

export const RedirectPopup = ({ show, text }: RedirectPopupProps) => {
  if (!show) return null

  return (
    <div className="fixed inset-0 z-50 flex h-screen items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-[90%] max-w-sm rounded-2xl bg-white p-8 text-center shadow-2xl">
        {/* Spinner */}
        <div className="border-muted border-t-primary mx-auto mb-6 h-12 w-12 animate-spin rounded-full border-4"></div>

        {/* Text */}
        <h2 className="text-lg font-semibold text-gray-800">{text}</h2>
      </div>
    </div>
  )
}
