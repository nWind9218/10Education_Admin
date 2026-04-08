// app/contexts/PopupContext.tsx
'use client'

import { RedirectPopup } from '@/components/Common/RedirectPopup'
import { createContext, useContext, useState } from 'react'

type PopupContextType = {
  show: (text: string) => void
  hide: () => void
}

const PopupContext = createContext<PopupContextType | null>(null)

export const PopupProvider = ({ children }: { children: React.ReactNode }) => {
  const [visible, setVisible] = useState(false)
  const [message, setMessage] = useState('')

  const show = (text: string) => {
    setMessage(text)
    setVisible(true)
  }

  const hide = () => setVisible(false)

  return (
    <PopupContext.Provider value={{ show, hide }}>
      {children}
      <RedirectPopup show={visible} text={message} />
    </PopupContext.Provider>
  )
}

export const usePopup = () => {
  const ctx = useContext(PopupContext)
  if (!ctx) throw new Error('usePopup must be used within PopupProvider')
  return ctx
}
