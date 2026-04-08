'use client'
import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import instance from '@/api/instance'

interface UseProfileOptions {
  redirect?: boolean
}

export function useProfile({ redirect = true }: UseProfileOptions = {}) {
  const navigate = useNavigate()
  const { data, isLoading, error } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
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
