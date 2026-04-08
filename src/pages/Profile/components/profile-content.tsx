'use client'

import { User } from 'lucide-react'

import Loading from '@/components/Common/Loading'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useProfile } from '@/hooks/useProfile'

import ProfileForm from './profile-form'

export default function ProfileContainer() {
  const { profile, isLoading } = useProfile()

  if (isLoading) {
    return (
      <div className="mx-auto w-full p-8">
        <Loading />
      </div>
    )
  }

  return (
    <div className="mx-auto w-full p-8">
      {/* Cover area */}
      <div className="mb-5 flex w-full flex-wrap gap-4">
        <Button variant="default" className={`flex items-center gap-2`} onClick={() => {}}>
          <User className="size-4" />
          Thông tin tài khoản
        </Button>
      </div>

      <Card className="rounded-2xl border-[#eaeaea] p-0 shadow-lg">
        <div className="flex flex-col gap-8 p-6 lg:flex-row">
          {/* <Separator orientation="vertical" className="hidden h-auto! bg-black lg:block" /> */}

          <ProfileForm user={profile} />
        </div>
      </Card>
    </div>
  )
}
