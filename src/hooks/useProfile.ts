'use client'
import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import instance from '@/api/instance'
import { getSession } from '@/services/auth.service'

interface UseProfileOptions {
  redirect?: boolean
}

export function useProfile({ redirect = true }: UseProfileOptions = {}) {
  const navigate = useNavigate()
  const { data, isLoading, error } = useQuery({
    queryKey: ['profile', 'session'],
    queryFn: async () => {
      // Check Better Auth session first
      const session = await getSession()
      if (!session?.user) {
        throw new Error('No active session')
      }
      
      // Then fetch user business profile
      const res = await instance.get(`/users/information`)
      return res
    },
    refetchOnMount: true,
    refetchOnWindowFocus: false,
  })

  // 🟢 chỉ redirect khi có lỗi 401 và redirect = true
  useEffect(() => {
    if (redirect && error && (error as Error).message.includes('401')) {
      navigate('/dang-nhap')
    }
  }, [error, navigate, redirect])

  return { profile: data?.data?.user, isLoading, error }
}
